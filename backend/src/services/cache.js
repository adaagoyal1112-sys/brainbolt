const { createClient } = require('redis');

let client = null;

async function getRedisClient() {
  if (!client) {
    client = createClient({
      url: `redis://${process.env.REDIS_HOST || 'redis'}:${process.env.REDIS_PORT || 6379}`,
    });
    client.on('error', (err) => console.error('Redis error:', err));
    client.on('connect', () => console.log('✅ Redis connected'));
    await client.connect();
  }
  return client;
}

// TTLs in seconds
const TTL = {
  USER_STATE: 300,        // 5 min - short TTL, write-through
  QUESTION_POOL: 3600,    // 1 hour - question pools rarely change
  LEADERBOARD: 30,        // 30 sec - leaderboard with frequent updates
  METRICS: 60,            // 1 min
};

const KEYS = {
  userState: (userId) => `user:state:${userId}`,
  questionPool: (difficulty) => `questions:pool:${difficulty}`,
  leaderboardScore: () => `leaderboard:score`,
  leaderboardStreak: () => `leaderboard:streak`,
  metrics: (userId) => `user:metrics:${userId}`,
};

async function getUserState(userId) {
  try {
    const redis = await getRedisClient();
    const data = await redis.get(KEYS.userState(userId));
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.error('Redis getUserState error:', err);
    return null;
  }
}

async function setUserState(userId, state) {
  try {
    const redis = await getRedisClient();
    await redis.setEx(KEYS.userState(userId), TTL.USER_STATE, JSON.stringify(state));
  } catch (err) {
    console.error('Redis setUserState error:', err);
  }
}

async function invalidateUserState(userId) {
  try {
    const redis = await getRedisClient();
    await redis.del(KEYS.userState(userId));
  } catch (err) {
    console.error('Redis invalidateUserState error:', err);
  }
}

async function getQuestionPool(difficulty) {
  try {
    const redis = await getRedisClient();
    const data = await redis.get(KEYS.questionPool(difficulty));
    return data ? JSON.parse(data) : null;
  } catch (err) {
    return null;
  }
}

async function setQuestionPool(difficulty, questions) {
  try {
    const redis = await getRedisClient();
    await redis.setEx(KEYS.questionPool(difficulty), TTL.QUESTION_POOL, JSON.stringify(questions));
  } catch (err) {
    console.error('Redis setQuestionPool error:', err);
  }
}

async function getLeaderboard(type) {
  try {
    const redis = await getRedisClient();
    const key = type === 'score' ? KEYS.leaderboardScore() : KEYS.leaderboardStreak();
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    return null;
  }
}

async function setLeaderboard(type, data) {
  try {
    const redis = await getRedisClient();
    const key = type === 'score' ? KEYS.leaderboardScore() : KEYS.leaderboardStreak();
    await redis.setEx(key, TTL.LEADERBOARD, JSON.stringify(data));
  } catch (err) {
    console.error('Redis setLeaderboard error:', err);
  }
}

async function invalidateLeaderboard() {
  try {
    const redis = await getRedisClient();
    await Promise.all([
      redis.del(KEYS.leaderboardScore()),
      redis.del(KEYS.leaderboardStreak()),
    ]);
  } catch (err) {
    console.error('Redis invalidateLeaderboard error:', err);
  }
}

module.exports = {
  getRedisClient,
  getUserState,
  setUserState,
  invalidateUserState,
  getQuestionPool,
  setQuestionPool,
  getLeaderboard,
  setLeaderboard,
  invalidateLeaderboard,
  KEYS,
  TTL,
};
