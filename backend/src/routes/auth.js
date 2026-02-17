const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { generateToken } = require('../middleware/auth');

const router = express.Router();

// POST /v1/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    if (username.length < 3 || username.length > 50) {
      return res.status(400).json({ error: 'Username must be 3-50 characters' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if username exists
    const existing = await pool.query('SELECT id FROM users WHERE username = $1', [username]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Username already taken' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const userResult = await pool.query(
      'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id',
      [username, passwordHash]
    );
    const userId = userResult.rows[0].id;

    // Initialize user state
    await pool.query(
      `INSERT INTO user_state (user_id, current_difficulty, streak, max_streak, total_score, state_version, confidence_score, correct_in_window, total_in_window)
       VALUES ($1, 3, 0, 0, 0, 1, 0.5, 0, 0)`,
      [userId]
    );

    // Initialize leaderboard entries
    await pool.query(
      'INSERT INTO leaderboard_score (user_id, username, total_score) VALUES ($1, $2, 0)',
      [userId, username]
    );
    await pool.query(
      'INSERT INTO leaderboard_streak (user_id, username, max_streak) VALUES ($1, $2, 0)',
      [userId, username]
    );

    const token = generateToken(userId, username);
    res.status(201).json({ token, userId, username });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /v1/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const result = await pool.query('SELECT id, password_hash FROM users WHERE username = $1', [username]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user.id, username);
    res.json({ token, userId: user.id, username });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
