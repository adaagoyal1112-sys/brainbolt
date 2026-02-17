import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button, Input } from '../components/ui';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(username, password);
      } else {
        await register(username, password);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--space-6)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background decoration */}
      <div style={{
        position: 'absolute',
        width: 600,
        height: 600,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(232,255,71,0.05) 0%, transparent 70%)',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        width: 400,
        height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(71,255,224,0.04) 0%, transparent 70%)',
        top: '20%',
        right: '10%',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%',
        maxWidth: 420,
        animation: 'fadeIn 0.5s ease',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
            marginBottom: 'var(--space-4)',
          }}>
            <div style={{
              width: 48,
              height: 48,
              background: 'var(--color-brand-primary)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              boxShadow: 'var(--shadow-brand)',
            }}>⚡</div>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-4xl)',
              fontWeight: 'var(--font-extrabold)',
              color: 'var(--color-text-primary)',
              letterSpacing: '-0.02em',
            }}>
              Brain<span style={{ color: 'var(--color-brand-primary)' }}>Bolt</span>
            </h1>
          </div>
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text-muted)',
            letterSpacing: '0.05em',
          }}>
            ADAPTIVE INTELLIGENCE CHALLENGE
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border-subtle)',
          borderRadius: 'var(--radius-2xl)',
          padding: 'var(--space-8)',
        }}>
          {/* Tab switcher */}
          <div style={{
            display: 'flex',
            background: 'var(--color-bg-base)',
            borderRadius: 'var(--radius-md)',
            padding: 3,
            marginBottom: 'var(--space-8)',
            gap: 3,
          }}>
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                style={{
                  flex: 1,
                  padding: 'var(--space-2) var(--space-4)',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 'var(--font-bold)',
                  letterSpacing: '0.05em',
                  transition: 'all var(--transition-base)',
                  background: mode === m ? 'var(--color-brand-primary)' : 'transparent',
                  color: mode === m ? 'var(--color-bg-base)' : 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                }}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            <Input
              label="Username"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="your_handle"
              autoFocus
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />

            {error && (
              <div style={{
                padding: 'var(--space-3) var(--space-4)',
                background: 'var(--color-error-bg)',
                border: '1px solid rgba(255,71,87,0.3)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-error)',
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-sm)',
              }}>
                {error}
              </div>
            )}

            <Button type="submit" size="lg" loading={loading} style={{ marginTop: 'var(--space-2)' }}>
              {mode === 'login' ? '⚡ Enter the Arena' : '🚀 Create Account'}
            </Button>
          </form>

          {mode === 'register' && (
            <p style={{
              marginTop: 'var(--space-5)',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-muted)',
              textAlign: 'center',
              lineHeight: 'var(--leading-relaxed)',
            }}>
              Test your knowledge across 10 difficulty levels.<br />
              The algorithm adapts to your skill in real time.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
