const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db');
const { authMiddleware } = require('../middleware/auth');
const { processAnswer, calculateAccuracy } = require('../services/adaptive');
const cache = require('../services/cache');

const router = express.Router();

// Helper: Get user state (cache-first)
async function getUserState(userId) {
  // Try cache first
  let state = await cache.getUserState(userId);
  if (state) return state;

  // Fallback to DB
  const { rows } = await pool.query('SELECT * FROM user_state WHERE user_id = $1', [userId]);
  if (rows.length === 0) return null;

  state = rows[0];
  await cache.setUserState(userId, state);
  return state;
}

// Helper: Get question pool for difficulty (cache-first, exclude recent)
async function getQuestion(difficulty, excludeId) {
  let pool_questions = await cache.getQuestionPool(difficulty);

  if (!pool_questions) {
    const { rows } = await pool.query(
      'SELECT id, difficulty, prompt, choices FROM questions WHERE difficulty = $1 ORDER BY RANDOM()',
      [difficulty]
    );
    pool_questions = rows;
    await cache.setQuestionPool(difficulty, pool_questions);
  }

  // Filter out last question to avoid immediate repeats
  const filtered = pool_questions.filter(q => q.id !== excludeId);
  if (filtered.length === 0) return pool_questions[0]; // Fallback if only one question at difficulty
  return filtered[Math.floor(Math.random() * filtered.length)];
}

// Helper: Get user's leaderboard ranks
async function getUserRanks(userId) {
  const [scoreRank, streakRank] = await Promise.all([
    pool.query(
      'SELECT COUNT(*)+1 as rank FROM leaderboard_score WHERE total_score > (SELECT total_score FROM leaderboard_score WHERE user_id = $1)',
      [userId]
    ),
    pool.query(
      'SELECT COUNT(*)+1 as rank FROM leaderboard_streak WHERE max_streak > (SELECT max_streak FROM leaderboard_streak WHERE user_id = $1)',
      [userId]
    ),
  ]);
  return {
    leaderboardRankScore: parseInt(scoreRank.rows[0].rank),
    leaderboardRankStreak: parseInt(streakRank.rows[0].rank),
  };
}

// GET /v1/quiz/next
router.get('/next', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    const state = await getUserState(userId);
    if (!state) {
      return res.status(404).json({ error: 'User state not found. Please register again.' });
    }

    const question = await getQuestion(state.current_difficulty, state.last_question_id);
    if (!question) {
      return res.status(404).json({ error: 'No questions available for this difficulty' });
    }

    // Create or reuse session
    let sessionId = req.query.sessionId;
    if (!sessionId) {
      const sessionResult = await pool.query(
        'INSERT INTO sessions (user_id) VALUES ($1) RETURNING id',
        [userId]
      );
      sessionId = sessionResult.rows[0].id;
    } else {
      await pool.query('UPDATE sessions SET last_active_at = NOW() WHERE id = $1', [sessionId]);
    }

    const ranks = await getUserRanks(userId);

    res.json({
      questionId: question.id,
      difficulty: state.current_difficulty,
      prompt: question.prompt,
      choices: question.choices,
      sessionId,
      stateVersion: state.state_version,
      currentScore: parseFloat(state.total_score),
      currentStreak: state.streak,
      maxStreak: state.max_streak,
      ...ranks,
    });
  } catch (err) {
    console.error('GET /quiz/next error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /v1/quiz/answer
router.post('/answer', authMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const userId = req.user.userId;
    const { sessionId, questionId, answer, stateVersion, answerIdempotencyKey } = req.body;

    if (!questionId || !answer || !answerIdempotencyKey) {
      return res.status(400).json({ error: 'Missing required fields: questionId, answer, answerIdempotencyKey' });
    }

    // IDEMPOTENCY CHECK: Return cached result if already processed
    const existing = await client.query(
      'SELECT * FROM answer_log WHERE idempotency_key = $1',
      [answerIdempotencyKey]
    );
    if (existing.rows.length > 0) {
      const log = existing.rows[0];
      const state = await getUserState(userId);
      const ranks = await getUserRanks(userId);
      return res.json({
        correct: log.correct,
        newDifficulty: state.current_difficulty,
        newStreak: state.streak,
        scoreDelta: parseFloat(log.score_delta),
        totalScore: parseFloat(state.total_score),
        stateVersion: state.state_version,
        idempotent: true,
        ...ranks,
      });
    }

    await client.query('BEGIN');

    // Lock user state row for update
    const stateResult = await client.query(
      'SELECT * FROM user_state WHERE user_id = $1 FOR UPDATE',
      [userId]
    );
    if (stateResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'User state not found' });
    }

    const state = stateResult.rows[0];

    // Optimistic concurrency: reject stale submissions
    if (stateVersion && parseInt(stateVersion) !== state.state_version) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: 'State version conflict. Please fetch a new question.',
        currentVersion: state.state_version,
      });
    }

    // Verify the question and check answer
    const questionResult = await client.query(
      'SELECT id, correct_answer, difficulty FROM questions WHERE id = $1',
      [questionId]
    );
    if (questionResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Question not found' });
    }

    const question = questionResult.rows[0];
    const isCorrect = answer.toUpperCase() === question.correct_answer.toUpperCase();

    // Run adaptive algorithm
    const result = processAnswer(state, isCorrect);

    // Update user state (strongly consistent via DB transaction)
    await client.query(
      `UPDATE user_state SET
        current_difficulty = $1,
        streak = $2,
        max_streak = $3,
        total_score = $4,
        last_question_id = $5,
        last_answer_at = NOW(),
        state_version = state_version + 1,
        confidence_score = $6,
        correct_in_window = $7,
        total_in_window = $8,
        updated_at = NOW()
       WHERE user_id = $9`,
      [
        result.newDifficulty,
        result.newStreak,
        result.newMaxStreak,
        result.newTotalScore,
        questionId,
        result.newConfidence,
        result.newCorrectInWindow,
        result.newTotalInWindow,
        userId,
      ]
    );

    // Log the answer (idempotency key stored here)
    await client.query(
      `INSERT INTO answer_log (idempotency_key, user_id, question_id, difficulty, answer, correct, score_delta, streak_at_answer)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [answerIdempotencyKey, userId, questionId, state.current_difficulty, answer, isCorrect, result.scoreDelta, state.streak]
    );

    // Update leaderboards atomically
    await client.query(
      'UPDATE leaderboard_score SET total_score = $1, updated_at = NOW() WHERE user_id = $2',
      [result.newTotalScore, userId]
    );
    await client.query(
      'UPDATE leaderboard_streak SET max_streak = $1, updated_at = NOW() WHERE user_id = $2',
      [result.newMaxStreak, userId]
    );

    await client.query('COMMIT');

    // Invalidate cache after successful DB commit
    await Promise.all([
      cache.invalidateUserState(userId),
      cache.invalidateLeaderboard(),
    ]);

    // Get updated ranks
    const ranks = await getUserRanks(userId);

    res.json({
      correct: isCorrect,
      correctAnswer: isCorrect ? undefined : question.correct_answer,
      newDifficulty: result.newDifficulty,
      newStreak: result.newStreak,
      maxStreak: result.newMaxStreak,
      scoreDelta: result.scoreDelta,
      totalScore: result.newTotalScore,
      stateVersion: state.state_version + 1,
      difficultyChanged: result.newDifficulty !== state.current_difficulty,
      ...ranks,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('POST /quiz/answer error:', err);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

// GET /v1/quiz/metrics
router.get('/metrics', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    const state = await getUserState(userId);
    if (!state) return res.status(404).json({ error: 'User not found' });

    // Get answer history for metrics
    const histResult = await pool.query(
      `SELECT difficulty, correct, answered_at FROM answer_log
       WHERE user_id = $1 ORDER BY answered_at DESC LIMIT 50`,
      [userId]
    );

    const logs = histResult.rows;
    const totalAnswers = logs.length;
    const correctAnswers = logs.filter(l => l.correct).length;
    const accuracy = calculateAccuracy(correctAnswers, totalAnswers);

    // Difficulty histogram
    const histogramResult = await pool.query(
      'SELECT difficulty, COUNT(*) as count FROM answer_log WHERE user_id = $1 GROUP BY difficulty ORDER BY difficulty',
      [userId]
    );
    const difficultyHistogram = {};
    histogramResult.rows.forEach(r => {
      difficultyHistogram[r.difficulty] = parseInt(r.count);
    });

    // Recent performance (last 10)
    const recentPerformance = logs.slice(0, 10).map(l => ({
      correct: l.correct,
      difficulty: l.difficulty,
      answeredAt: l.answered_at,
    }));

    res.json({
      currentDifficulty: state.current_difficulty,
      streak: state.streak,
      maxStreak: state.max_streak,
      totalScore: parseFloat(state.total_score),
      accuracy,
      difficultyHistogram,
      recentPerformance,
      totalAnswered: totalAnswers,
      confidenceScore: parseFloat(state.confidence_score),
    });
  } catch (err) {
    console.error('GET /quiz/metrics error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
