import { useState, lazy, Suspense } from 'react';
import { useAuth } from './hooks/useAuth';
import { Spinner } from './components/ui';

// Lazy-loaded pages for code splitting
const QuizPage = lazy(() => import('./pages/QuizPage'));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage'));
const MetricsPage = lazy(() => import('./pages/MetricsPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));

function PageLoader() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <Spinner size={40} />
    </div>
  );
}

function NavBar({ currentPage, onNavigate, user, onLogout }) {
  return (
    <nav style={{
      borderBottom: '1px solid var(--color-border-subtle)',
      background: 'rgba(10,10,15,0.8)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '0 var(--space-6)',
    }}>
      <div style={{
        maxWidth: 720,
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 56,
      }}>
        {/* Logo */}
        <button
          onClick={() => onNavigate('quiz')}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
          }}
        >
          <span style={{ fontSize: 20 }}>⚡</span>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 'var(--font-extrabold)',
            fontSize: 'var(--text-lg)',
            color: 'var(--color-text-primary)',
            letterSpacing: '-0.02em',
          }}>
            Brain<span style={{ color: 'var(--color-brand-primary)' }}>Bolt</span>
          </span>
        </button>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          {[
            { id: 'quiz', label: '⚡ Quiz' },
            { id: 'leaderboard', label: '🏆 Board' },
            { id: 'metrics', label: '📊 Stats' },
          ].map(nav => (
            <button
              key={nav.id}
              onClick={() => onNavigate(nav.id)}
              style={{
                background: currentPage === nav.id ? 'rgba(232,255,71,0.1)' : 'transparent',
                border: currentPage === nav.id ? '1px solid var(--color-border-brand)' : '1px solid transparent',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-2) var(--space-3)',
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-xs)',
                color: currentPage === nav.id ? 'var(--color-brand-primary)' : 'var(--color-text-muted)',
                transition: 'all var(--transition-base)',
              }}
            >
              {nav.label}
            </button>
          ))}

          <div style={{ width: 1, height: 20, background: 'var(--color-border-subtle)', margin: '0 var(--space-1)' }} />

          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            {user?.username}
          </span>

          <button
            onClick={onLogout}
            style={{
              background: 'transparent', border: '1px solid var(--color-border-subtle)',
              borderRadius: 'var(--radius-md)', padding: 'var(--space-1) var(--space-3)',
              cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)',
              color: 'var(--color-text-muted)',
              transition: 'all var(--transition-base)',
            }}
          >
            Exit
          </button>
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  const { user, loading, logout } = useAuth();
  const [page, setPage] = useState('quiz');

  if (loading) return <PageLoader />;
  if (!user) {
    return (
      <Suspense fallback={<PageLoader />}>
        <AuthPage />
      </Suspense>
    );
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      <NavBar currentPage={page} onNavigate={setPage} user={user} onLogout={logout} />
      <main style={{ paddingTop: 'var(--space-6)' }}>
        <Suspense fallback={<PageLoader />}>
          {page === 'quiz' && <QuizPage onNavigate={setPage} />}
          {page === 'leaderboard' && <LeaderboardPage onNavigate={setPage} />}
          {page === 'metrics' && <MetricsPage onNavigate={setPage} />}
        </Suspense>
      </main>
    </div>
  );
}
