import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import {
  Button, Card, Badge, Spinner, DifficultyMeter, StatCard, Toast
} from '../components/ui';

const CHOICE_LABELS = ['A', 'B', 'C', 'D'];

export default function QuizPage({ onNavigate }) {
  const { user } = useAuth();
  const [question, setQuestion] = useState(null);
  const [sessionId, setSessionId] = useState(() => localStorage.getItem('bb_sessionId') || null);
  const [stateVersion, setStateVersion] = useState(1);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null); // { correct, scoreDelta, newDifficulty, ... }
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Live stats
  const [stats, setStats] = useState({
    score: 0,
    streak: 0,
    maxStreak: 0,
    difficulty: 3,
    rankScore: null,
    rankStreak: null,
  });

  const [scoreAnimation, setScoreAnimation] = useState(false);
  const timeoutRef = useRef(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadQuestion = useCallback(async (sid) => {
    setLoading(true);
    setSelected(null);
    setResult(null);
    setError(null);
    try {
      const data = await api.getNextQuestion(sid || sessionId);
      setQuestion(data);
      setStateVersion(data.stateVersion);

      if (data.sessionId) {
        setSessionId(data.sessionId);
        localStorage.setItem('bb_sessionId', data.sessionId);
      }

      setStats(prev => ({
        ...prev,
        score: data.currentScore,
        streak: data.currentStreak,
        maxStreak: data.maxStreak || prev.maxStreak,
        difficulty: data.difficulty,
        rankScore: data.leaderboardRankScore,
        rankStreak: data.leaderboardRankStreak,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    loadQuestion(sessionId);
  }, []);

  async function handleAnswer(choice) {
    if (selected || submitting || !question) return;

    setSelected(choice);
    setSubmitting(true);

    const idempotencyKey = `${user.userId}-${question.questionId}-${Date.now()}`;

    try {
      const data = await api.submitAnswer({
        sessionId,
        questionId: question.questionId,
        answer: choice,
        stateVersion,
        answerIdempotencyKey: idempotencyKey,
      });

      setResult(data);
      setStateVersion(data.stateVersion);

      // Update stats with animation
      if (data.scoreDelta > 0) {
        setScoreAnimation(true);
        setTimeout(() => setScoreAnimation(false), 700);
      }

      setStats({
        score: data.totalScore,
        streak: data.newStreak,
        maxStreak: data.maxStreak,
        difficulty: data.newDifficulty,
        rankScore: data.leaderboardRankScore,
        rankStreak: data.leaderboardRankStreak,
      });

      // Streak messages
      if (data.correct && data.newStreak > 0 && data.newStreak % 5 === 0) {
        showToast(`🔥 ${data.newStreak} streak! Keep going!`, 'success');
      }
      if (!data.correct && data.newStreak === 0) {
        // Streak broken - no toast needed, UI shows it
      }
      if (data.difficultyChanged) {
        const msg = data.newDifficulty > question.difficulty
          ? `⬆️ Difficulty increased to ${data.newDifficulty}!`
          : `⬇️ Difficulty adjusted to ${data.newDifficulty}`;
        showToast(msg, data.newDifficulty > question.difficulty ? 'success' : 'info');
      }

    } catch (err) {
      setError(err.message);
      setSelected(null);
    } finally {
      setSubmitting(false);
    }
  }

  function handleNext() {
    loadQuestion(sessionId);
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Spinner size={40} />
        <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
          Calibrating question...
        </p>
      </div>
    );
  }

  if (error && !question) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
        <p style={{ color: 'var(--color-error)', fontFamily: 'var(--font-mono)', marginBottom: 'var(--space-4)' }}>{error}</p>
        <Button onClick={() => loadQuestion(sessionId)}>Try Again</Button>
      </div>
    );
  }

  const getChoiceStyle = (choiceId) => {
    const base = {
      width: '100%',
      padding: 'var(--space-4) var(--space-5)',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--color-border-default)',
      background: 'var(--color-bg-surface)',
      cursor: selected ? 'default' : 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-4)',
      transition: 'all var(--transition-base)',
      textAlign: 'left',
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-base)',
      color: 'var(--color-text-primary)',
      animation: 'fadeIn 0.3s ease',
    };

    if (!result) {
      // Before answer
      if (selected === choiceId) {
        return { ...base, border: '1px solid var(--color-brand-primary)', background: 'rgba(232,255,71,0.08)' };
      }
      return base;
    }

    // After answer reveal
    const correctAnswer = result.correctAnswer || (result.correct ? selected : null);

    if (choiceId === selected && result.correct) {
      return { ...base, border: '1px solid var(--color-success)', background: 'var(--color-success-bg)', boxShadow: 'var(--shadow-success)' };
    }
    if (choiceId === selected && !result.correct) {
      return { ...base, border: '1px solid var(--color-error)', background: 'var(--color-error-bg)', animation: 'shake 0.4s ease' };
    }
    if (!result.correct && choiceId === result.correctAnswer) {
      return { ...base, border: '1px solid var(--color-success)', background: 'var(--color-success-bg)' };
    }
    return { ...base, opacity: 0.4 };
  };

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--space-6)' }}>
      {/* Stats Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 'var(--space-3)',
        marginBottom: 'var(--space-6)',
      }}>
        <StatCard
          label="Score"
          value={stats.score.toLocaleString()}
          icon="⚡"
          color="var(--color-brand-primary)"
          animate={scoreAnimation}
        />
        <StatCard
          label="Streak"
          value={stats.streak}
          subvalue={`Best: ${stats.maxStreak}`}
          icon={stats.streak > 0 ? '🔥' : '💤'}
          color={stats.streak > 0 ? 'var(--color-warning)' : 'var(--color-text-muted)'}
        />
        <StatCard
          label="Rank (Score)"
          value={stats.rankScore !== null ? `#${stats.rankScore}` : '—'}
          icon="🏆"
          color="var(--color-brand-secondary)"
        />
        <StatCard
          label="Rank (Streak)"
          value={stats.rankStreak !== null ? `#${stats.rankStreak}` : '—'}
          icon="⚔️"
          color="var(--color-brand-purple)"
        />
      </div>

      {/* Difficulty Meter */}
      <div style={{
        background: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-4) var(--space-5)',
        marginBottom: 'var(--space-6)',
      }}>
        <DifficultyMeter difficulty={stats.difficulty} />
      </div>

      {/* Question Card */}
      {question && (
        <div style={{
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border-subtle)',
          borderRadius: 'var(--radius-2xl)',
          padding: 'var(--space-8)',
          marginBottom: 'var(--space-6)',
          animation: 'fadeIn 0.4s ease',
        }}>
          {/* Question header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
            <Badge variant="brand">Level {question.difficulty}</Badge>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              {submitting ? '⏳ Checking...' : result ? (result.correct ? '✓ Correct' : '✗ Wrong') : 'Choose wisely'}
            </span>
          </div>

          {/* Question text */}
          <p style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-xl)',
            fontWeight: 'var(--font-semibold)',
            color: 'var(--color-text-primary)',
            lineHeight: 'var(--leading-snug)',
            marginBottom: 'var(--space-8)',
          }}>
            {question.prompt}
          </p>

          {/* Choices */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {question.choices && question.choices.map((choice, idx) => (
              <button
                key={choice.id}
                onClick={() => handleAnswer(choice.id)}
                disabled={!!selected || submitting}
                style={getChoiceStyle(choice.id)}
              >
                <span style={{
                  width: 32,
                  height: 32,
                  borderRadius: 'var(--radius-sm)',
                  background: selected === choice.id
                    ? (result?.correct ? 'var(--color-success)' : 'var(--color-error)')
                    : 'var(--color-bg-overlay)',
                  color: selected === choice.id ? 'var(--color-bg-base)' : 'var(--color-text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 'var(--font-bold)',
                  flexShrink: 0,
                  transition: 'all var(--transition-base)',
                }}>
                  {CHOICE_LABELS[idx]}
                </span>
                <span style={{ fontWeight: 'var(--font-normal)', fontSize: 'var(--text-base)', flex: 1 }}>
                  {choice.text}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Result feedback */}
      {result && (
        <div style={{
          background: result.correct ? 'var(--color-success-bg)' : 'var(--color-error-bg)',
          border: `1px solid ${result.correct ? 'rgba(71,255,176,0.3)' : 'rgba(255,71,87,0.3)'}`,
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-5) var(--space-6)',
          marginBottom: 'var(--space-6)',
          animation: 'fadeIn 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 'var(--font-bold)',
              fontSize: 'var(--text-lg)',
              color: result.correct ? 'var(--color-success)' : 'var(--color-error)',
              marginBottom: 'var(--space-1)',
            }}>
              {result.correct ? '🎯 Correct!' : '💥 Wrong!'}
            </div>
            {result.correct && result.scoreDelta > 0 && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                +{result.scoreDelta} pts {result.newStreak > 1 ? `· 🔥 ${result.newStreak} streak` : ''}
              </div>
            )}
            {!result.correct && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                Streak reset • Difficulty {result.difficultyChanged ? 'adjusted' : 'maintained'}
              </div>
            )}
          </div>
          <Button onClick={handleNext} size="md">
            Next →
          </Button>
        </div>
      )}

      {/* Nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
        <Button variant="ghost" size="sm" onClick={() => onNavigate('leaderboard')}>
          🏆 Leaderboard
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onNavigate('metrics')}>
          📊 My Stats
        </Button>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
    </div>
  );
}
