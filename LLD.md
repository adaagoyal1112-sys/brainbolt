# BrainBolt — Low-Level Design (LLD)

## 1. System Architecture

```
┌───────────────────┐     HTTP/REST     ┌──────────────────────┐
│  React SPA        │ ◄────────────────► │  Express.js API      │
│  (Nginx, Port 3000)│                  │  (Node.js, Port 3001) │
└───────────────────┘                  └──────────┬───────────┘
                                                   │
                                     ┌─────────────┼─────────────┐
                                     ▼             ▼             ▼
                               ┌──────────┐ ┌──────────┐ ┌──────────┐
                               │PostgreSQL│ │  Redis   │ │ (future) │
                               │(Port 5432)│ │(Port 6379)│ │WebSocket │
                               └──────────┘ └──────────┘ └──────────┘
```

---

## 2. Module Responsibilities

### Backend Modules

| Module | Responsibility |
|--------|---------------|
| `src/index.js` | Express app bootstrap, middleware registration, rate limiting, server startup with DB retry |
| `src/db/index.js` | PostgreSQL pool, schema migration, question seeding |
| `src/db/seeds.js` | 40 questions across 10 difficulty levels (static seed data) |
| `src/services/adaptive.js` | Core adaptive algorithm: confidence scoring, difficulty transitions, score calculation, inactivity decay |
| `src/services/cache.js` | Redis client, TTL strategy, cache get/set/invalidate for user state, question pools, leaderboards |
| `src/middleware/auth.js` | JWT generation and verification middleware |
| `src/routes/auth.js` | POST /auth/register and POST /auth/login with bcrypt password hashing |
| `src/routes/quiz.js` | GET /quiz/next, POST /quiz/answer (with transaction + idempotency), GET /quiz/metrics |
| `src/routes/leaderboard.js` | GET /leaderboard/score, GET /leaderboard/streak with cache + live user rank |

### Frontend Modules

| Module | Responsibility |
|--------|---------------|
| `src/main.jsx` | React root, AuthProvider injection |
| `src/App.jsx` | Client-side routing, NavBar, lazy loading of pages |
| `src/hooks/useAuth.jsx` | Authentication context: login/register/logout, localStorage token persistence |
| `src/lib/api.js` | Centralized fetch wrapper with JWT injection and error handling |
| `src/styles/tokens.css` | Design system tokens (colors, spacing, typography, radius, shadows, breakpoints) |
| `src/components/ui.jsx` | Reusable component library: Button, Input, Card, Badge, Spinner, ProgressBar, StatCard, DifficultyMeter, Toast, LeaderboardRow |
| `src/pages/AuthPage.jsx` | Login/Register with tab switcher |
| `src/pages/QuizPage.jsx` | Main quiz interface: question display, choice selection, real-time stats bar, difficulty meter |
| `src/pages/LeaderboardPage.jsx` | Dual leaderboard (score + streak) with polling and current user rank highlight |
| `src/pages/MetricsPage.jsx` | Difficulty histogram, accuracy, recent performance, confidence score visualization |

---

## 3. API Schemas

### POST /v1/auth/register
```
Request:  { username: string, password: string }
Response: { token: string, userId: uuid, username: string }
Errors:   400 (missing fields), 409 (username taken), 500
```

### POST /v1/auth/login
```
Request:  { username: string, password: string }
Response: { token: string, userId: uuid, username: string }
Errors:   400, 401 (invalid credentials), 500
```

### GET /v1/quiz/next
```
Headers:  Authorization: Bearer <token>
Query:    sessionId? (optional, reuse existing session)
Response: {
  questionId: uuid,
  difficulty: 1-10,
  prompt: string,
  choices: [{ id: "A"|"B"|"C"|"D", text: string }],
  sessionId: uuid,
  stateVersion: number,
  currentScore: number,
  currentStreak: number,
  maxStreak: number,
  leaderboardRankScore: number,
  leaderboardRankStreak: number
}
```

### POST /v1/quiz/answer
```
Headers:  Authorization: Bearer <token>
Request: {
  sessionId: uuid,
  questionId: uuid,
  answer: "A"|"B"|"C"|"D",
  stateVersion: number,       // optimistic concurrency control
  answerIdempotencyKey: string // client-generated unique key
}
Response: {
  correct: boolean,
  correctAnswer?: string,     // only on wrong answers
  newDifficulty: 1-10,
  newStreak: number,
  maxStreak: number,
  scoreDelta: number,
  totalScore: number,
  stateVersion: number,
  difficultyChanged: boolean,
  leaderboardRankScore: number,
  leaderboardRankStreak: number,
  idempotent?: true           // present if duplicate submission
}
Errors: 400, 401, 404, 409 (stateVersion conflict)
```

### GET /v1/quiz/metrics
```
Response: {
  currentDifficulty: number,
  streak: number,
  maxStreak: number,
  totalScore: number,
  accuracy: number,           // 0-100 percent
  difficultyHistogram: { [1-10]: count },
  recentPerformance: [{ correct, difficulty, answeredAt }],
  totalAnswered: number,
  confidenceScore: number     // 0-1 internal algorithm state
}
```

### GET /v1/leaderboard/score
```
Response: {
  leaderboard: [{ userId, username, totalScore, rank }],
  currentUser: { userId, rank, totalScore }
}
```

### GET /v1/leaderboard/streak
```
Response: {
  leaderboard: [{ userId, username, maxStreak, rank }],
  currentUser: { userId, rank }
}
```

---

## 4. Database Schema

```sql
-- Users
users (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username     VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at   TIMESTAMP DEFAULT NOW()
)

-- Questions (seeded, rarely changes)
questions (
  id           UUID PRIMARY KEY,
  difficulty   INTEGER NOT NULL CHECK (1-10),  INDEX
  prompt       TEXT NOT NULL,
  choices      JSONB NOT NULL,   -- [{ id, text }]
  correct_answer VARCHAR(10) NOT NULL,
  tags         TEXT[] DEFAULT '{}'
)

-- User state (one row per user, locked on update)
user_state (
  user_id           UUID PRIMARY KEY REFERENCES users,
  current_difficulty INTEGER DEFAULT 3,
  streak             INTEGER DEFAULT 0,
  max_streak         INTEGER DEFAULT 0,
  total_score        NUMERIC(12,2) DEFAULT 0,
  last_question_id   UUID REFERENCES questions,
  last_answer_at     TIMESTAMP,
  state_version      INTEGER DEFAULT 1,
  -- Adaptive algorithm internal state
  confidence_score   NUMERIC(5,2) DEFAULT 0.5,
  correct_in_window  INTEGER DEFAULT 0,
  total_in_window    INTEGER DEFAULT 0,
  updated_at         TIMESTAMP DEFAULT NOW()
)

-- Answer log (idempotency + history)
answer_log (
  id               UUID PRIMARY KEY,
  idempotency_key  VARCHAR(100) UNIQUE NOT NULL,  INDEX
  user_id          UUID NOT NULL REFERENCES users,  INDEX
  question_id      UUID NOT NULL REFERENCES questions,
  difficulty       INTEGER NOT NULL,
  answer           VARCHAR(10) NOT NULL,
  correct          BOOLEAN NOT NULL,
  score_delta      NUMERIC(10,2) NOT NULL,
  streak_at_answer INTEGER NOT NULL,
  answered_at      TIMESTAMP DEFAULT NOW()
)

-- Leaderboards (denormalized for fast reads)
leaderboard_score (
  user_id     UUID PRIMARY KEY REFERENCES users,
  username    VARCHAR(50) NOT NULL,
  total_score NUMERIC(12,2) DEFAULT 0,  INDEX (DESC)
  updated_at  TIMESTAMP DEFAULT NOW()
)

leaderboard_streak (
  user_id    UUID PRIMARY KEY REFERENCES users,
  username   VARCHAR(50) NOT NULL,
  max_streak INTEGER DEFAULT 0,  INDEX (DESC)
  updated_at TIMESTAMP DEFAULT NOW()
)

-- Sessions
sessions (
  id             UUID PRIMARY KEY,
  user_id        UUID NOT NULL REFERENCES users,
  created_at     TIMESTAMP DEFAULT NOW(),
  last_active_at TIMESTAMP DEFAULT NOW()
)
```

---

## 5. Cache Strategy

### Keys and TTLs

| Cache Key | TTL | Invalidation Strategy |
|-----------|-----|----------------------|
| `user:state:{userId}` | 300s | Write-through: invalidate on every answer submission (after DB commit) |
| `questions:pool:{difficulty}` | 3600s | Time-based (questions rarely change); manual invalidation on admin seed |
| `leaderboard:score` | 30s | Invalidate after every answer submission |
| `leaderboard:streak` | 30s | Invalidate after every answer submission |
| `user:metrics:{userId}` | 60s | Invalidate on answer submission |

### Cache Strategy Description

**User State (Write-Through Cache)**:
- On read: check Redis first, fallback to PostgreSQL, write back to Redis
- On write: DB transaction first (strongly consistent), then invalidate Redis key
- This ensures Redis never serves stale data — worst case is a cache miss that hits DB

**Question Pools (Read-Through Cache)**:
- Questions are read-heavy and static; 1-hour TTL is acceptable
- On cache miss, load all questions for that difficulty from DB and cache the array
- Questions are filtered randomly client-side to avoid repeat of last question

**Leaderboards (Short TTL + Invalidation)**:
- 30-second TTL provides near-real-time updates without DB pressure
- Each answer submission explicitly invalidates both leaderboard caches
- Current user's rank is ALWAYS fetched fresh from DB (not cached) for accuracy

**Guaranteed Real-Time Updates**:
- After each POST /quiz/answer, cache is invalidated AFTER DB commit
- Next GET /quiz/next always reflects the latest state (reads from DB on cache miss)
- Frontend polls leaderboard every 15s and receives stateVersion in each answer response

---

## 6. Adaptive Algorithm — Pseudocode

```
CONSTANTS:
  MIN_DIFF = 1, MAX_DIFF = 10
  CONFIDENCE_UP_THRESHOLD = 0.70
  CONFIDENCE_DOWN_THRESHOLD = 0.30
  CONFIDENCE_CORRECT_DELTA = +0.18
  CONFIDENCE_WRONG_DELTA = -0.22  (asymmetric: wrong answers penalize more)
  INACTIVITY_THRESHOLD = 30 minutes

FUNCTION processAnswer(state, isCorrect):
  // Step 1: Inactivity decay
  IF now - state.lastAnswerAt > INACTIVITY_THRESHOLD AND state.streak > 0:
    state.streak = 0
    state.confidence_score = MAX(0.3, state.confidence_score - 0.1)

  // Step 2: Update streak
  newStreak = isCorrect ? state.streak + 1 : 0
  newMaxStreak = MAX(state.maxStreak, newStreak)

  // Step 3: Calculate score delta
  diffWeight = 0.5 + (state.difficulty - 1) × (1.5 / 9)  // 0.5 to 2.0
  streakMultiplier = MIN(1 + state.streak × 0.1, 3.0)     // capped at 3x
  scoreDelta = isCorrect ? ROUND(100 × diffWeight × streakMultiplier) : 0

  // Step 4: Update confidence score with momentum
  direction = isCorrect ? 1 : -1
  distanceFromCenter = state.confidence - 0.5
  momentum = IF (direction × distanceFromCenter > 0) THEN 1.2 ELSE 0.8
  delta = (isCorrect ? +0.18 : -0.22) × momentum
  newConfidence = CLAMP(state.confidence + delta, 0, 1)

  // Step 5: Determine difficulty change (hysteresis band)
  newDifficulty = state.currentDifficulty
  IF newConfidence >= 0.70 AND state.currentDifficulty < 10:
    newDifficulty = state.currentDifficulty + 1
  ELIF newConfidence <= 0.30 AND state.currentDifficulty > 1:
    newDifficulty = state.currentDifficulty - 1

  // Step 6: Reset confidence if difficulty changed (prevents immediate re-flip)
  IF newDifficulty != state.currentDifficulty:
    newConfidence = 0.5 + (newConfidence - 0.5) × 0.3  // partial reset toward center

  RETURN { newDifficulty, newStreak, newMaxStreak, scoreDelta, newConfidence }
```

### Why This Prevents Ping-Pong

The classic ping-pong scenario (correct → difficulty up → wrong → difficulty down → repeat):

- **Without stabilization**: Every correct answer flips difficulty up, every wrong flips down
- **With confidence score**:
  - Confidence starts at 0.5 (neutral)
  - Correct: confidence → 0.68 (below 0.70 threshold → no difficulty change yet)
  - Correct again: confidence → 0.82 → difficulty increases
  - Wrong: confidence → 0.60 (still above 0.30 → no decrease)
  - Wrong again: confidence → 0.38 → still above 0.30
  - Wrong third time: confidence → 0.16 → difficulty decreases
  - **Result**: Requires 2-3 consecutive answers in the same direction before difficulty shifts

- **Momentum**: If you're consistently correct (confidence > 0.5), each correct answer moves confidence MORE (+1.2x). This means sustained performance changes difficulty faster than random correct/wrong alternation.

- **Difficulty reset on change**: When difficulty changes, confidence partially resets toward 0.5. This means you can't immediately bounce back — you need to re-establish performance at the new difficulty level.

---

## 7. Score Calculation

```
Score Formula:
  scoreDelta = BASE × difficultyWeight × streakMultiplier

  BASE = 100 points
  difficultyWeight = 0.5 + (difficulty - 1) × (1.5/9)
    → Level 1: 0.5× → 50 pts
    → Level 5: 1.17× → 117 pts
    → Level 10: 2.0× → 200 pts (before streak)
  
  streakMultiplier = MIN(1 + streak × 0.1, 3.0)
    → Streak 0: 1.0× (no bonus)
    → Streak 5: 1.5×
    → Streak 10: 2.0×
    → Streak 20+: 3.0× (capped)

Example: Level 8, Streak 15
  diffWeight = 0.5 + 7 × (1.5/9) = 1.67
  streakMult = MIN(1 + 15 × 0.1, 3.0) = 2.5
  scoreDelta = 100 × 1.67 × 2.5 = 417.5 pts
```

---

## 8. Leaderboard Update Strategy

1. **Write path** (POST /quiz/answer):
   - All within a DB transaction: update `user_state`, insert `answer_log`, UPDATE `leaderboard_score`, UPDATE `leaderboard_streak`
   - After COMMIT: invalidate Redis `leaderboard:score` and `leaderboard:streak` keys

2. **Read path** (GET /leaderboard/*):
   - Check Redis cache (TTL: 30s)
   - On miss: SQL `RANK() OVER (ORDER BY score DESC)` with LIMIT 10
   - Current user's rank: always fetched fresh via `COUNT(*) WHERE score > myScore`

3. **Real-time guarantees**:
   - Leaderboard is consistent with DB within 30 seconds (cache TTL)
   - User's OWN rank is returned fresh in every `POST /quiz/answer` response
   - Frontend re-fetches leaderboard after every answer AND polls every 15s
   - This means leaderboard reflects changes within max(30s TTL, 15s poll interval) = 30s

---

## 9. Edge Cases

### Adaptive Algorithm Edge Cases

| Edge Case | Handling |
|-----------|---------|
| **Ping-pong instability** | Confidence score + hysteresis band: requires 2-3 consistent answers before difficulty shifts; partial reset on change |
| **At minimum difficulty (1) getting wrong** | `currentDifficulty = MAX(1, newDiff)` — clamped, no underflow |
| **At maximum difficulty (10) getting correct** | `currentDifficulty = MIN(10, newDiff)` — clamped, no overflow |
| **All wrong at difficulty 1** | Stays at difficulty 1, score stays 0, no crash |
| **All correct at difficulty 10** | Stays at 10, score accumulates with max difficulty weight |
| **Inactivity > 30 min** | Streak resets to 0, confidence drops slightly, difficulty preserved |
| **No questions at a difficulty level** | `getQuestion()` handles empty pool gracefully, won't crash |

### Scoring Edge Cases

| Edge Case | Handling |
|-----------|---------|
| **Streak reset on wrong answer** | `newStreak = isCorrect ? streak + 1 : 0` — atomic in same transaction |
| **Score never goes negative** | `scoreDelta = 0` for wrong answers (no penalty, by design) |
| **Streak multiplier overflow** | Capped at 3.0x via `MIN()` |
| **Floating point precision** | `NUMERIC(12,2)` in DB, `ROUND()` in JS before storage |

### Concurrency & Idempotency Edge Cases

| Edge Case | Handling |
|-----------|---------|
| **Duplicate answer submission** | `idempotency_key` UNIQUE constraint; duplicate returns cached result without re-processing |
| **Concurrent answer submissions (same user)** | `SELECT ... FOR UPDATE` row-level lock on `user_state` prevents race conditions |
| **Stale state submission** | `stateVersion` optimistic locking; returns 409 if version mismatch |
| **Network retry sending same answer twice** | Client generates unique `answerIdempotencyKey` = `userId-questionId-timestamp`; second attempt returns first result |
| **Server restart between question and answer** | State persisted in DB; session can be resumed with `sessionId` query param |

### System Edge Cases

| Edge Case | Handling |
|-----------|---------|
| **Redis connection failure** | All cache operations wrapped in try/catch; falls through to DB reads gracefully |
| **DB connection failure on startup** | Retry loop with 10 attempts × 3s delay before giving up |
| **Rate limit abuse** | 100 req/min global, 30 answers/min per user via express-rate-limit |
| **User registered but no state** | Register endpoint creates `user_state` row atomically |
| **JWT expiry mid-session** | 401 response; frontend shows auth error and redirects to login |

---

## 10. Non-Functional Requirements

### Strong Consistency
- All user state updates (streak, score, difficulty) happen in a single PostgreSQL transaction
- `SELECT ... FOR UPDATE` prevents concurrent modification of the same user's state
- Leaderboard tables updated atomically within the same transaction

### Idempotency
- `answerIdempotencyKey` stored with UNIQUE constraint in `answer_log`
- Duplicate submissions return the previous result without side effects
- Client generates key as `{userId}-{questionId}-{timestamp}` (unique per attempt)

### Stateless App Server
- JWT stored client-side, no server-side sessions
- All request context derived from JWT + DB state
- Multiple backend instances can handle requests without sticky sessions

### Rate Limiting
- 100 requests/minute per IP (global)
- 30 answer submissions/minute per user (anti-farming)
- Configurable via environment variables

---

## 11. Running the Application

```bash
# Single command to build and run everything
docker-compose up --build

# Application will be available at:
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
# Health check: http://localhost:3001/health
```

### Environment Variables (docker-compose.yml)
- `JWT_SECRET`: Change in production
- `DB_PASSWORD`: Change in production
- `FRONTEND_URL`: CORS origin for backend

---

## 12. Future Improvements

- **WebSocket/SSE**: Real-time leaderboard push instead of polling
- **Question tagging**: Filter questions by topic (math, history, etc.)
- **Lives system**: Limited wrong answers before cooldown
- **Team mode**: Compete in real-time against another player
- **Admin panel**: Question management, user management
- **Analytics**: Heatmaps of difficulty progression over time
- **Mobile app**: React Native port with same backend
