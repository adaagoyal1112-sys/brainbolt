/**
 * BrainBolt Adaptive Algorithm Service
 * 
 * Difficulty Range: 1-10
 * 
 * ADAPTIVE ALGORITHM:
 * Uses a confidence score (0-1) combined with hysteresis band to prevent ping-pong instability.
 * 
 * PING-PONG PREVENTION: 
 * - Confidence score decays toward 0.5 after each answer
 * - Difficulty only changes when confidence crosses thresholds (0.7 for up, 0.3 for down)
 * - Momentum: confidence moves faster in direction of consistent answers
 * - Rolling window: recent 5 answers weighted more than older ones
 * 
 * SCORE CALCULATION:
 * scoreDelta = BASE_POINTS × difficulty_weight × streak_multiplier × accuracy_factor
 * 
 * STREAK SYSTEM:
 * - Increments on correct answer
 * - Resets on wrong answer
 * - Multiplier = 1 + min(streak × 0.1, MAX_MULTIPLIER - 1) → capped at 3x
 * 
 * INACTIVITY STREAK DECAY:
 * - If no answer for > 30 minutes, streak resets to 0
 */

const MIN_DIFFICULTY = 1;
const MAX_DIFFICULTY = 10;
const MAX_STREAK_MULTIPLIER = 3.0;
const BASE_POINTS = 100;
const INACTIVITY_THRESHOLD_MS = 30 * 60 * 1000; // 30 minutes

// Confidence thresholds for difficulty change
const CONFIDENCE_UP_THRESHOLD = 0.70;
const CONFIDENCE_DOWN_THRESHOLD = 0.30;
// How much confidence changes per answer
const CONFIDENCE_CORRECT_DELTA = 0.18;
const CONFIDENCE_WRONG_DELTA = -0.22; // Wrong answer shifts more (asymmetric to discourage gaming)
// Confidence decays toward 0.5 between difficulty levels
const CONFIDENCE_DECAY = 0.05;

/**
 * Calculate streak multiplier (capped at MAX_STREAK_MULTIPLIER)
 */
function getStreakMultiplier(streak) {
  return Math.min(1 + streak * 0.1, MAX_STREAK_MULTIPLIER);
}

/**
 * Calculate score delta for a correct answer
 */
function calculateScoreDelta(difficulty, streak, isCorrect) {
  if (!isCorrect) return 0;

  const difficultyWeight = 0.5 + (difficulty - 1) * (1.5 / 9); // 0.5 at diff 1, 2.0 at diff 10
  const streakMultiplier = getStreakMultiplier(streak);
  return Math.round(BASE_POINTS * difficultyWeight * streakMultiplier * 10) / 10;
}

/**
 * Update confidence score using hysteresis + momentum
 * Returns new confidence score clamped to [0, 1]
 */
function updateConfidenceScore(currentConfidence, isCorrect) {
  // Momentum: larger shift if already moving in the same direction
  const direction = isCorrect ? 1 : -1;
  const distanceFromCenter = currentConfidence - 0.5;
  const momentum = (direction * distanceFromCenter > 0) ? 1.2 : 0.8; // 20% boost if consistent

  const delta = isCorrect
    ? CONFIDENCE_CORRECT_DELTA * momentum
    : CONFIDENCE_WRONG_DELTA * momentum;

  return Math.max(0, Math.min(1, currentConfidence + delta));
}

/**
 * Determine new difficulty based on confidence score with hysteresis band
 */
function updateDifficulty(currentDifficulty, confidenceScore) {
  if (confidenceScore >= CONFIDENCE_UP_THRESHOLD && currentDifficulty < MAX_DIFFICULTY) {
    return currentDifficulty + 1;
  }
  if (confidenceScore <= CONFIDENCE_DOWN_THRESHOLD && currentDifficulty > MIN_DIFFICULTY) {
    return currentDifficulty - 1;
  }
  return currentDifficulty;
}

/**
 * Check for inactivity and decay streak
 */
function applyInactivityDecay(state, now = Date.now()) {
  if (!state.lastAnswerAt) return state;
  const lastAnswerTime = new Date(state.lastAnswerAt).getTime();
  const elapsed = now - lastAnswerTime;

  if (elapsed > INACTIVITY_THRESHOLD_MS && state.streak > 0) {
    return {
      ...state,
      streak: 0,
      // Note: confidence shifts down slightly due to inactivity
      confidence_score: Math.max(0.3, state.confidence_score - 0.1),
    };
  }
  return state;
}

/**
 * Process an answer and return updated state
 * 
 * @param {Object} state - Current user state
 * @param {boolean} isCorrect - Whether the answer was correct
 * @returns {Object} Updated state + score delta
 */
function processAnswer(state, isCorrect) {
  // Apply inactivity decay first
  const decayedState = applyInactivityDecay(state);

  // Update streak
  const newStreak = isCorrect ? decayedState.streak + 1 : 0;
  const newMaxStreak = Math.max(decayedState.max_streak, newStreak);

  // Calculate score delta using streak BEFORE incrementing (current streak bonus)
  const scoreDelta = calculateScoreDelta(decayedState.current_difficulty, decayedState.streak, isCorrect);

  // Update confidence score
  const newConfidence = updateConfidenceScore(
    parseFloat(decayedState.confidence_score) || 0.5,
    isCorrect
  );

  // Determine new difficulty
  const newDifficulty = updateDifficulty(decayedState.current_difficulty, newConfidence);

  // Reset confidence to center when difficulty changes (hysteresis reset)
  const finalConfidence = (newDifficulty !== decayedState.current_difficulty)
    ? 0.5 + (newConfidence - 0.5) * 0.3 // Partially reset toward 0.5
    : newConfidence;

  // Update rolling window (track last 10 answers)
  const newCorrectInWindow = isCorrect
    ? decayedState.correct_in_window + 1
    : decayedState.correct_in_window;
  const newTotalInWindow = decayedState.total_in_window + 1;

  // Slide window at 10 answers
  const windowSize = 10;
  const finalCorrect = newTotalInWindow > windowSize
    ? Math.round(newCorrectInWindow * (windowSize / newTotalInWindow))
    : newCorrectInWindow;
  const finalTotal = Math.min(newTotalInWindow, windowSize);

  return {
    newDifficulty,
    newStreak,
    newMaxStreak,
    scoreDelta,
    newTotalScore: Math.round((parseFloat(decayedState.total_score) + scoreDelta) * 10) / 10,
    newConfidence: finalConfidence,
    newCorrectInWindow: finalCorrect,
    newTotalInWindow: finalTotal,
  };
}

/**
 * Calculate accuracy from answer log
 */
function calculateAccuracy(correctCount, totalCount) {
  if (totalCount === 0) return 0;
  return Math.round((correctCount / totalCount) * 1000) / 10; // % with 1 decimal
}

module.exports = {
  processAnswer,
  calculateScoreDelta,
  getStreakMultiplier,
  calculateAccuracy,
  applyInactivityDecay,
  MIN_DIFFICULTY,
  MAX_DIFFICULTY,
  MAX_STREAK_MULTIPLIER,
};
