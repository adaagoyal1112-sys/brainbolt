import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Spinner, StatCard, Badge, ProgressBar } from '../components/ui';

export default function MetricsPage({ onNavigate }) {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getMetrics()
      .then(setMetrics)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Spinner size={40} />
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
        <p style={{ color: 'var(--color-error)', fontFamily: 'var(--font-mono)' }}>{error || 'Failed to load metrics'}</p>
      </div>
    );
  }

  const diffLevels = Array.from({ length: 10 }, (_, i) => i + 1);
  const maxCount = Math.max(...Object.values(metrics.difficultyHistogram || {}), 1);

  const diffColors = {
    1: '#47FF94', 2: '#47FFD4', 3: '#47E8FF', 4: '#47B0FF',
    5: '#6F47FF', 6: '#9B47FF', 7: '#CC47FF', 8: '#FF47CC',
    9: '#FF4790', 10: '#FF4757',
  };

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--space-6)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-8)' }}>
        <div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-3xl)',
            fontWeight: 'var(--font-extrabold)',
            letterSpacing: '-0.02em',
            marginBottom: 'var(--space-1)',
          }}>
            My Performance
          </h2>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', letterSpacing: '0.05em' }}>
            ADAPTIVE ANALYTICS · {metrics.totalAnswered || 0} QUESTIONS ANSWERED
          </p>
        </div>
        <button
          onClick={() => onNavigate('quiz')}
          style={{
            background: 'transparent', border: '1px solid var(--color-border-default)',
            borderRadius: 'var(--radius-md)', padding: 'var(--space-2) var(--space-4)',
            color: 'var(--color-text-secondary)', cursor: 'pointer',
            fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)',
          }}
        >← Back</button>
      </div>

      {/* Main stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <StatCard label="Total Score" value={metrics.totalScore?.toLocaleString() || 0} icon="⚡" color="var(--color-brand-primary)" />
        <StatCard label="Accuracy" value={`${metrics.accuracy || 0}%`} icon="🎯" color="var(--color-brand-secondary)" />
        <StatCard label="Current Streak" value={metrics.streak || 0} icon="🔥" color="var(--color-warning)" subvalue={`Best: ${metrics.maxStreak}`} />
        <StatCard label="Current Difficulty" value={metrics.currentDifficulty || 1} icon="⚔️" color="var(--color-brand-purple)" subvalue={`Confidence: ${((metrics.confidenceScore || 0.5) * 100).toFixed(0)}%`} />
      </div>

      {/* Difficulty histogram */}
      <div style={{
        background: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border-subtle)',
        borderRadius: 'var(--radius-xl)',
        padding: 'var(--space-6)',
        marginBottom: 'var(--space-6)',
      }}>
        <h3 style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          color: 'var(--color-text-muted)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          marginBottom: 'var(--space-5)',
        }}>
          Questions by Difficulty Level
        </h3>

        <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-end', height: 80 }}>
          {diffLevels.map(level => {
            const count = metrics.difficultyHistogram?.[level] || 0;
            const height = maxCount > 0 ? `${(count / maxCount) * 100}%` : '4px';
            const isCurrent = level === metrics.currentDifficulty;
            return (
              <div key={level} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)', height: '100%', justifyContent: 'flex-end' }}>
                <div style={{
                  width: '100%',
                  height,
                  minHeight: 4,
                  background: diffColors[level],
                  borderRadius: 'var(--radius-sm)',
                  opacity: isCurrent ? 1 : 0.6,
                  transition: 'height 0.5s ease',
                  boxShadow: isCurrent ? `0 0 12px ${diffColors[level]}66` : 'none',
                  position: 'relative',
                }}>
                  {isCurrent && (
                    <div style={{
                      position: 'absolute',
                      top: -20,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontSize: 10,
                      fontFamily: 'var(--font-mono)',
                      color: diffColors[level],
                      whiteSpace: 'nowrap',
                    }}>YOU</div>
                  )}
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--color-text-muted)' }}>{level}</span>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-2)' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Novice</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Godlike</span>
        </div>
      </div>

      {/* Recent performance */}
      {metrics.recentPerformance && metrics.recentPerformance.length > 0 && (
        <div style={{
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border-subtle)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-6)',
        }}>
          <h3 style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-muted)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-5)',
          }}>
            Recent Answers (Last 10)
          </h3>

          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {metrics.recentPerformance.map((item, idx) => (
              <div
                key={idx}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 'var(--radius-sm)',
                  background: item.correct ? 'var(--color-success-bg)' : 'var(--color-error-bg)',
                  border: `1px solid ${item.correct ? 'rgba(71,255,176,0.3)' : 'rgba(255,71,87,0.3)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: 2,
                  animation: `fadeIn ${0.1 * idx}s ease`,
                }}
                title={`Difficulty ${item.difficulty} · ${item.correct ? 'Correct' : 'Wrong'}`}
              >
                <span style={{ fontSize: 12 }}>{item.correct ? '✓' : '✗'}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--color-text-muted)' }}>
                  Lv{item.difficulty}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
