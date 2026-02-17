# ⚡ BrainBolt — Adaptive Infinite Quiz Platform

An adaptive quiz platform that serves one question at a time, intelligently adjusting difficulty based on your performance using a confidence-based adaptive algorithm.

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/brainbolt.git
cd brainbolt

# Run everything with a single command
docker-compose up --build
```

Open [http://localhost:3000](http://localhost:3000) — that's it!

## 🎯 Features

- **Adaptive Difficulty**: 10 difficulty levels with confidence-based algorithm that prevents ping-pong instability
- **Real-Time Scoring**: Points calculated using difficulty weight × streak multiplier
- **Streak System**: Up to 3× score multiplier for consecutive correct answers
- **Live Leaderboards**: Top 10 by total score and by max streak, updating in real-time
- **Performance Metrics**: Difficulty histogram, accuracy tracking, recent performance view
- **Idempotent Answers**: Duplicate submissions handled gracefully
- **Inactivity Decay**: Streak resets after 30 minutes of inactivity

## 🏗️ Architecture

| Service | Port | Tech |
|---------|------|------|
| Frontend | 3000 | React + Vite + Nginx |
| Backend | 3001 | Node.js + Express |
| Database | 5432 | PostgreSQL 16 |
| Cache | 6379 | Redis 7 |

## 🧠 Adaptive Algorithm

Uses a **confidence score** (0–1) with a **hysteresis band** to prevent ping-pong:

- Difficulty increases only when confidence ≥ 0.70 (requires ~2 consecutive correct)
- Difficulty decreases only when confidence ≤ 0.30 (requires ~3 consecutive wrong)
- Momentum: consistent answers move confidence faster than alternating ones
- Difficulty change resets confidence toward center (prevents immediate re-flip)

## 📊 Score Formula

```
score = 100 × difficultyWeight × streakMultiplier

difficultyWeight: 0.5 (level 1) to 2.0 (level 10)
streakMultiplier: 1.0 + streak × 0.1, capped at 3.0×
```

## 📁 Project Structure

```
brainbolt/
├── backend/
│   ├── src/
│   │   ├── db/           # PostgreSQL schema + seed data
│   │   ├── middleware/   # JWT auth
│   │   ├── routes/       # auth, quiz, leaderboard
│   │   └── services/     # adaptive algorithm, Redis cache
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI component library
│   │   ├── hooks/        # Auth context
│   │   ├── lib/          # API client
│   │   ├── pages/        # Quiz, Leaderboard, Metrics, Auth
│   │   └── styles/       # Design system tokens
│   └── Dockerfile
├── LLD.md                # Full Low-Level Design document
└── docker-compose.yml    # Single-command deployment
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /v1/auth/register | Create account |
| POST | /v1/auth/login | Get JWT token |
| GET | /v1/quiz/next | Get next question |
| POST | /v1/quiz/answer | Submit answer |
| GET | /v1/quiz/metrics | Get user statistics |
| GET | /v1/leaderboard/score | Top 10 by score |
| GET | /v1/leaderboard/streak | Top 10 by streak |

## 🧩 Edge Cases Handled

- Ping-pong instability: confidence score + hysteresis
- Duplicate submissions: idempotency key uniqueness
- Concurrent updates: row-level locking (SELECT FOR UPDATE)
- Stale state: optimistic concurrency with stateVersion
- Inactivity: streak decay after 30 min
- Boundary conditions: difficulty clamped to [1, 10]
- Redis failure: graceful fallback to PostgreSQL
- DB startup: retry loop with backoff

## 📄 Full Design

See [LLD.md](./LLD.md) for complete low-level design including pseudocode, DB schema, cache strategy, and edge case analysis.
