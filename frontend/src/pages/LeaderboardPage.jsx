import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { Spinner, LeaderboardRow, Badge } from '../components/ui';

export default function LeaderboardPage({ onNavigate }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('score');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let interval;
    async function fetchData() {
      try {
        const fn = tab === 'score' ? api.getScoreLeaderboard : api.getStreakLeaderboard;
        const result = await fn();
        setData(result);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
    interval = setInterval(fetchData, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, [tab]);

  const handleTabChange = (newTab) => {
    setTab(newTab);
    setLoading(true);
    setData(null);
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: 'var(--space-6)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-8)' }}>
        <div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-3xl)',
            fontWeight: 'var(--font-extrabold)',
            letterSpacing: '-0.02em',
            marginBottom: 'var(--space-1)',
          }}>
            Leaderboard
          </h2>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', letterSpacing: '0.05em' }}>
            LIVE RANKINGS · UPDATES EVERY 15s
          </p>
        </div>
        <button
          onClick={() => onNavigate('quiz')}
          style={{
            background: 'transparent',
            border: '1px solid var(--color-border-default)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-2) var(--space-4)',
            color: 'var(--color-text-secondary)',
            cursor: 'pointer',
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-sm)',
          }}
        >
          ← Back
        </button>
      </div>

      {/* Tab switcher */}
      <div style={{
        display: 'flex',
        background: 'var(--color-bg-surface)',
        borderRadius: 'var(--radius-lg)',
        padding: 4,
        marginBottom: 'var(--space-6)',
        border: '1px solid var(--color-border-subtle)',
      }}>
        {[
          { id: 'score', label: '⚡ Total Score' },
          { id: 'streak', label: '🔥 Best Streak' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => handleTabChange(t.id)}
            style={{
              flex: 1,
              padding: 'var(--space-3)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--font-bold)',
              transition: 'all var(--transition-base)',
              background: tab === t.id ? 'var(--color-brand-primary)' : 'transparent',
              color: tab === t.id ? 'var(--color-bg-base)' : 'var(--color-text-muted)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Current user rank highlight */}
      {data?.currentUser && (
        <div style={{
          background: 'rgba(232,255,71,0.05)',
          border: '1px solid var(--color-border-brand)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-4) var(--space-5)',
          marginBottom: 'var(--space-6)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Your Rank
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--font-extrabold)', color: 'var(--color-brand-primary)' }}>
              #{data.currentUser.rank}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {tab === 'score' ? 'Your Score' : 'Your Max Streak'}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xl)', fontWeight: 'var(--font-bold)', color: 'var(--color-text-primary)' }}>
              {tab === 'score'
                ? (data.currentUser.totalScore || 0).toLocaleString()
                : data.currentUser.maxStreak || 0}
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard list */}
      <div style={{
        background: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border-subtle)',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
      }}>
        <div style={{
          padding: 'var(--space-4) var(--space-5)',
          borderBottom: '1px solid var(--color-border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Top 10 Players
          </span>
          {loading && <Spinner size={14} />}
        </div>

        <div style={{ padding: 'var(--space-2)' }}>
          {loading && !data && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}>
              <Spinner size={32} />
            </div>
          )}

          {error && (
            <div style={{ padding: 'var(--space-6)', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-error)' }}>
              {error}
            </div>
          )}

          {data?.leaderboard && data.leaderboard.length === 0 && (
            <div style={{ padding: 'var(--space-12)', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
              No players yet. Be the first!
            </div>
          )}

          {data?.leaderboard?.map((entry) => (
            <LeaderboardRow
              key={entry.userId}
              rank={entry.rank}
              username={entry.username}
              value={tab === 'score'
                ? entry.totalScore?.toLocaleString()
                : entry.maxStreak}
              label={tab === 'streak' ? ' 🔥' : ''}
              isCurrentUser={entry.userId === user?.userId}
            />
          ))}
        </div>
      </div>

      <p style={{
        marginTop: 'var(--space-4)',
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-xs)',
        color: 'var(--color-text-muted)',
        textAlign: 'center',
      }}>
        Rankings update in real-time after each answer
      </p>
    </div>
  );
}
