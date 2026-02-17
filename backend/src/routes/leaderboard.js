const express = require('express');
const { pool } = require('../db');
const { authMiddleware } = require('../middleware/auth');
const cache = require('../services/cache');

const router = express.Router();

const LEADERBOARD_LIMIT = 10;

// GET /v1/leaderboard/score
router.get('/score', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Try cache
    let data = await cache.getLeaderboard('score');
    if (!data) {
      const { rows } = await pool.query(
        `SELECT ls.user_id, ls.username, ls.total_score,
                RANK() OVER (ORDER BY ls.total_score DESC) as rank
         FROM leaderboard_score ls
         ORDER BY ls.total_score DESC
         LIMIT $1`,
        [LEADERBOARD_LIMIT]
      );
      data = rows.map(r => ({
        userId: r.user_id,
        username: r.username,
        totalScore: parseFloat(r.total_score),
        rank: parseInt(r.rank),
      }));
      await cache.setLeaderboard('score', data);
    }

    // Get current user's rank (always fresh)
    const rankResult = await pool.query(
      `SELECT COUNT(*) + 1 as rank, ls.total_score
       FROM leaderboard_score ls
       WHERE ls.total_score > (SELECT total_score FROM leaderboard_score WHERE user_id = $1)`,
      [userId]
    );

    res.json({
      leaderboard: data,
      currentUser: {
        userId,
        rank: parseInt(rankResult.rows[0].rank),
        totalScore: parseFloat(rankResult.rows[0].total_score) || 0,
      },
    });
  } catch (err) {
    console.error('GET /leaderboard/score error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /v1/leaderboard/streak
router.get('/streak', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    let data = await cache.getLeaderboard('streak');
    if (!data) {
      const { rows } = await pool.query(
        `SELECT ls.user_id, ls.username, ls.max_streak,
                RANK() OVER (ORDER BY ls.max_streak DESC) as rank
         FROM leaderboard_streak ls
         ORDER BY ls.max_streak DESC
         LIMIT $1`,
        [LEADERBOARD_LIMIT]
      );
      data = rows.map(r => ({
        userId: r.user_id,
        username: r.username,
        maxStreak: parseInt(r.max_streak),
        rank: parseInt(r.rank),
      }));
      await cache.setLeaderboard('streak', data);
    }

    const rankResult = await pool.query(
      `SELECT COUNT(*) + 1 as rank
       FROM leaderboard_streak
       WHERE max_streak > (SELECT max_streak FROM leaderboard_streak WHERE user_id = $1)`,
      [userId]
    );

    res.json({
      leaderboard: data,
      currentUser: {
        userId,
        rank: parseInt(rankResult.rows[0].rank),
      },
    });
  } catch (err) {
    console.error('GET /leaderboard/streak error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
