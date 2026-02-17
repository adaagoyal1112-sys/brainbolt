import { useState } from 'react';

/* =====================
   BUTTON COMPONENT
   ===================== */
export function Button({ children, variant = 'primary', size = 'md', disabled, loading, onClick, style, ...props }) {
  const styles = {
    base: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--space-2)',
      fontFamily: 'var(--font-display)',
      fontWeight: 'var(--font-bold)',
      cursor: disabled || loading ? 'not-allowed' : 'pointer',
      border: 'none',
      borderRadius: 'var(--radius-md)',
      transition: 'all var(--transition-base)',
      opacity: disabled ? 0.5 : 1,
      outline: 'none',
      letterSpacing: '0.02em',
    },
    sizes: {
      sm: { padding: 'var(--space-2) var(--space-4)', fontSize: 'var(--text-sm)' },
      md: { padding: 'var(--space-3) var(--space-6)', fontSize: 'var(--text-base)' },
      lg: { padding: 'var(--space-4) var(--space-8)', fontSize: 'var(--text-lg)' },
    },
    variants: {
      primary: {
        background: 'var(--color-brand-primary)',
        color: 'var(--color-bg-base)',
      },
      secondary: {
        background: 'var(--color-bg-elevated)',
        color: 'var(--color-text-primary)',
        border: '1px solid var(--color-border-default)',
      },
      ghost: {
        background: 'transparent',
        color: 'var(--color-text-secondary)',
        border: '1px solid var(--color-border-subtle)',
      },
      danger: {
        background: 'var(--color-error)',
        color: '#fff',
      },
    },
  };

  return (
    <button
      style={{ ...styles.base, ...styles.sizes[size], ...styles.variants[variant], ...style }}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && <Spinner size={16} />}
      {children}
    </button>
  );
}

/* =====================
   INPUT COMPONENT
   ===================== */
export function Input({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      {label && (
        <label style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          color: 'var(--color-text-secondary)',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
        }}>
          {label}
        </label>
      )}
      <input
        style={{
          background: 'var(--color-bg-elevated)',
          border: `1px solid ${error ? 'var(--color-error)' : 'var(--color-border-default)'}`,
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-3) var(--space-4)',
          color: 'var(--color-text-primary)',
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-sm)',
          width: '100%',
          transition: 'border-color var(--transition-base)',
          outline: 'none',
        }}
        {...props}
      />
      {error && (
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-error)', fontFamily: 'var(--font-mono)' }}>
          {error}
        </span>
      )}
    </div>
  );
}

/* =====================
   CARD COMPONENT
   ===================== */
export function Card({ children, glow, style, ...props }) {
  return (
    <div
      style={{
        background: 'var(--color-bg-surface)',
        border: `1px solid ${glow ? 'var(--color-border-brand)' : 'var(--color-border-subtle)'}`,
        borderRadius: 'var(--radius-xl)',
        padding: 'var(--space-6)',
        boxShadow: glow ? 'var(--shadow-brand)' : 'none',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

/* =====================
   BADGE COMPONENT
   ===================== */
export function Badge({ children, variant = 'default', style }) {
  const variants = {
    default: { bg: 'var(--color-bg-elevated)', color: 'var(--color-text-secondary)', border: 'var(--color-border-default)' },
    brand: { bg: 'rgba(232,255,71,0.1)', color: 'var(--color-brand-primary)', border: 'rgba(232,255,71,0.3)' },
    success: { bg: 'var(--color-success-bg)', color: 'var(--color-success)', border: 'rgba(71,255,176,0.3)' },
    error: { bg: 'var(--color-error-bg)', color: 'var(--color-error)', border: 'rgba(255,71,87,0.3)' },
    purple: { bg: 'rgba(155,71,255,0.1)', color: 'var(--color-brand-purple)', border: 'rgba(155,71,255,0.3)' },
  };
  const v = variants[variant] || variants.default;
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--space-1)',
      padding: 'var(--space-1) var(--space-3)',
      borderRadius: 'var(--radius-full)',
      background: v.bg,
      color: v.color,
      border: `1px solid ${v.border}`,
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      fontWeight: 'var(--font-bold)',
      letterSpacing: '0.05em',
      ...style,
    }}>
      {children}
    </span>
  );
}

/* =====================
   SPINNER COMPONENT
   ===================== */
export function Spinner({ size = 24, color = 'var(--color-brand-primary)' }) {
  return (
    <div style={{
      width: size,
      height: size,
      border: `2px solid transparent`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0,
    }} />
  );
}

/* =====================
   PROGRESS BAR COMPONENT
   ===================== */
export function ProgressBar({ value, max, color = 'var(--color-brand-primary)', label }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', fontFamily: 'var(--font-mono)' }}>{label}</span>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>{value}/{max}</span>
        </div>
      )}
      <div style={{
        height: 4,
        background: 'var(--color-bg-elevated)',
        borderRadius: 'var(--radius-full)',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: color,
          borderRadius: 'var(--radius-full)',
          transition: 'width 0.5s var(--transition-spring)',
        }} />
      </div>
    </div>
  );
}

/* =====================
   STAT CARD COMPONENT
   ===================== */
export function StatCard({ label, value, subvalue, icon, color = 'var(--color-brand-primary)', animate }) {
  return (
    <div style={{
      background: 'var(--color-bg-surface)',
      border: '1px solid var(--color-border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: 'var(--space-4) var(--space-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-1)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {label}
        </span>
        {icon && <span style={{ fontSize: 'var(--text-lg)' }}>{icon}</span>}
      </div>
      <div style={{
        fontSize: 'var(--text-2xl)',
        fontWeight: 'var(--font-extrabold)',
        color,
        fontFamily: 'var(--font-mono)',
        animation: animate ? 'scoreUp 0.6s ease forwards' : 'none',
      }}>
        {value}
      </div>
      {subvalue && (
        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
          {subvalue}
        </div>
      )}
    </div>
  );
}

/* =====================
   DIFFICULTY METER
   ===================== */
export function DifficultyMeter({ difficulty }) {
  const colors = ['#47FF94', '#47FFE0', '#47B0FF', '#9B47FF', '#FF4757'];
  const colorIdx = Math.floor((difficulty - 1) / 2);
  const color = colors[Math.min(colorIdx, colors.length - 1)];

  const labels = ['', 'Novice', 'Easy', 'Medium', 'Hard', 'Expert', 'Master', 'Elite', 'Genius', 'Legendary', 'Godlike'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Difficulty</span>
        <span style={{ fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)', color, fontWeight: 'var(--font-bold)' }}>
          {labels[difficulty]} (Lv.{difficulty})
        </span>
      </div>
      <div style={{ display: 'flex', gap: 3 }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 'var(--radius-full)',
              background: i < difficulty ? color : 'var(--color-bg-overlay)',
              transition: 'background 0.3s ease',
              opacity: i < difficulty ? 1 : 0.4,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* =====================
   TOAST COMPONENT
   ===================== */
export function Toast({ message, type = 'info', onDismiss }) {
  const colors = {
    info: 'var(--color-brand-secondary)',
    success: 'var(--color-success)',
    error: 'var(--color-error)',
    warning: 'var(--color-warning)',
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: 'var(--space-8)',
      right: 'var(--space-8)',
      background: 'var(--color-bg-elevated)',
      border: `1px solid ${colors[type]}`,
      borderRadius: 'var(--radius-lg)',
      padding: 'var(--space-4) var(--space-5)',
      color: colors[type],
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      zIndex: 1000,
      animation: 'slideInRight 0.3s ease',
      maxWidth: 320,
      boxShadow: 'var(--shadow-lg)',
      cursor: 'pointer',
    }}
    onClick={onDismiss}
    >
      {message}
    </div>
  );
}

/* =====================
   LEADERBOARD ROW
   ===================== */
export function LeaderboardRow({ rank, username, value, isCurrentUser, label = '' }) {
  const isTop3 = rank <= 3;
  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-3)',
      padding: 'var(--space-3) var(--space-4)',
      borderRadius: 'var(--radius-md)',
      background: isCurrentUser ? 'rgba(232,255,71,0.06)' : 'transparent',
      border: isCurrentUser ? '1px solid var(--color-border-brand)' : '1px solid transparent',
      transition: 'all var(--transition-base)',
      animation: 'fadeIn 0.3s ease',
    }}>
      <span style={{
        fontSize: isTop3 ? 'var(--text-lg)' : 'var(--text-sm)',
        fontFamily: 'var(--font-mono)',
        color: 'var(--color-text-muted)',
        width: 28,
        textAlign: 'center',
      }}>
        {isTop3 ? medals[rank - 1] : rank}
      </span>
      <span style={{
        flex: 1,
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-sm)',
        color: isCurrentUser ? 'var(--color-brand-primary)' : 'var(--color-text-primary)',
        fontWeight: isCurrentUser ? 'var(--font-bold)' : 'var(--font-normal)',
      }}>
        {username}
        {isCurrentUser && <span style={{ color: 'var(--color-text-muted)', marginLeft: 4 }}>(you)</span>}
      </span>
      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-sm)',
        color: isTop3 ? 'var(--color-brand-primary)' : 'var(--color-text-secondary)',
        fontWeight: isTop3 ? 'var(--font-bold)' : 'var(--font-normal)',
      }}>
        {value}{label}
      </span>
    </div>
  );
}
