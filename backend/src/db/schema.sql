-- BrainBolt Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Questions table (seeded with static list)
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  difficulty INTEGER NOT NULL CHECK (difficulty BETWEEN 1 AND 10),
  prompt TEXT NOT NULL,
  choices JSONB NOT NULL,
  correct_answer VARCHAR(10) NOT NULL,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);

-- User state table (one row per user)
CREATE TABLE IF NOT EXISTS user_state (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  current_difficulty INTEGER DEFAULT 3 CHECK (current_difficulty BETWEEN 1 AND 10),
  streak INTEGER DEFAULT 0,
  max_streak INTEGER DEFAULT 0,
  total_score NUMERIC(12,2) DEFAULT 0,
  last_question_id UUID REFERENCES questions(id),
  last_answer_at TIMESTAMP,
  state_version INTEGER DEFAULT 1,
  -- Adaptive algorithm state
  confidence_score NUMERIC(5,2) DEFAULT 0.5,
  correct_in_window INTEGER DEFAULT 0,
  total_in_window INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Answer log for idempotency and history
CREATE TABLE IF NOT EXISTS answer_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key VARCHAR(100) UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id),
  question_id UUID NOT NULL REFERENCES questions(id),
  difficulty INTEGER NOT NULL,
  answer VARCHAR(10) NOT NULL,
  correct BOOLEAN NOT NULL,
  score_delta NUMERIC(10,2) NOT NULL,
  streak_at_answer INTEGER NOT NULL,
  answered_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_answer_log_user ON answer_log(user_id);
CREATE INDEX IF NOT EXISTS idx_answer_log_idempotency ON answer_log(idempotency_key);

-- Leaderboard score table
CREATE TABLE IF NOT EXISTS leaderboard_score (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  username VARCHAR(50) NOT NULL,
  total_score NUMERIC(12,2) DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_leaderboard_score ON leaderboard_score(total_score DESC);

-- Leaderboard streak table
CREATE TABLE IF NOT EXISTS leaderboard_streak (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  username VARCHAR(50) NOT NULL,
  max_streak INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_leaderboard_streak ON leaderboard_streak(max_streak DESC);

-- Sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  last_active_at TIMESTAMP DEFAULT NOW()
);
