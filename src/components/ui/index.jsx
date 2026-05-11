import { clsx } from 'clsx'

// ── Card ──────────────────────────────────────────────────────
export function Card({ children, className, elevated = false, ...props }) {
  return (
    <div
      className={clsx('card', elevated && 'card-elevated', className)}
      style={{
        background: 'white',
        borderRadius: 'var(--radius-lg)',
        boxShadow: elevated ? 'var(--shadow-lg)' : 'var(--shadow-sm)',
        border: '1px solid var(--slate-200)',
        ...props.style
      }}
      {...props}
    >
      {children}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────
const BADGE_COLORS = {
  scheduled:   { bg: '#eff6ff', color: '#2563eb' },
  confirmed:   { bg: '#ecfdf5', color: '#059669' },
  in_progress: { bg: '#fef3c7', color: '#d97706' },
  completed:   { bg: '#f0fdf4', color: '#16a34a' },
  cancelled:   { bg: '#fef2f2', color: '#dc2626' },
  no_show:     { bg: '#f3f4f6', color: '#6b7280' },
  paid:        { bg: '#ecfdf5', color: '#059669' },
  pending:     { bg: '#fef3c7', color: '#d97706' },
  overdue:     { bg: '#fef2f2', color: '#dc2626' },
  active:      { bg: '#ecfdf5', color: '#059669' },
  inactive:    { bg: '#f3f4f6', color: '#6b7280' },
  admin:       { bg: 'var(--teal-100)', color: 'var(--teal-700)' },
  dentist:     { bg: '#ede9fe', color: '#7c3aed' },
  receptionist:{ bg: '#fff7ed', color: '#c2410c' },
  patient:     { bg: '#f0f9ff', color: '#0369a1' },
}

export function Badge({ children, variant = 'scheduled', style: extraStyle }) {
  const colors = BADGE_COLORS[variant] || BADGE_COLORS.scheduled
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '3px 10px',
      borderRadius: '99px',
      fontSize: '0.75rem',
      fontWeight: '600',
      letterSpacing: '0.02em',
      background: colors.bg,
      color: colors.color,
      ...extraStyle
    }}>
      {children}
    </span>
  )
}

// ── Input ─────────────────────────────────────────────────────
export function Input({ label, error, className, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--slate-700)' }}>
          {label}
        </label>
      )}
      <input
        style={{
          width: '100%',
          padding: '10px 14px',
          border: `1.5px solid ${error ? 'var(--error)' : 'var(--slate-300)'}`,
          borderRadius: 'var(--radius-md)',
          fontSize: '0.9375rem',
          outline: 'none',
          transition: 'border-color 0.2s, box-shadow 0.2s',
          background: 'white',
          color: 'var(--slate-800)',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--teal-400)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--error)' : 'var(--slate-300)'}
        {...props}
      />
      {error && <span style={{ fontSize: '0.8125rem', color: 'var(--error)' }}>{error}</span>}
    </div>
  )
}

// ── Select ────────────────────────────────────────────────────
export function Select({ label, error, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--slate-700)' }}>
          {label}
        </label>
      )}
      <select
        style={{
          width: '100%',
          padding: '10px 14px',
          border: `1.5px solid ${error ? 'var(--error)' : 'var(--slate-300)'}`,
          borderRadius: 'var(--radius-md)',
          fontSize: '0.9375rem',
          outline: 'none',
          background: 'white',
          color: 'var(--slate-800)',
          cursor: 'pointer',
          transition: 'border-color 0.2s',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--teal-400)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--error)' : 'var(--slate-300)'}
        {...props}
      >
        {children}
      </select>
      {error && <span style={{ fontSize: '0.8125rem', color: 'var(--error)' }}>{error}</span>}
    </div>
  )
}

// ── Textarea ──────────────────────────────────────────────────
export function Textarea({ label, error, rows = 3, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--slate-700)' }}>
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        style={{
          width: '100%',
          padding: '10px 14px',
          border: `1.5px solid ${error ? 'var(--error)' : 'var(--slate-300)'}`,
          borderRadius: 'var(--radius-md)',
          fontSize: '0.9375rem',
          outline: 'none',
          resize: 'vertical',
          background: 'white',
          color: 'var(--slate-800)',
          fontFamily: 'var(--font-body)',
          transition: 'border-color 0.2s',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--teal-400)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--error)' : 'var(--slate-300)'}
        {...props}
      />
      {error && <span style={{ fontSize: '0.8125rem', color: 'var(--error)' }}>{error}</span>}
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null

  const maxW = { sm: '400px', md: '560px', lg: '720px', xl: '900px' }[size]

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(10,31,30,0.6)',
        backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
        animation: 'fadeIn 0.2s ease'
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white',
          borderRadius: 'var(--radius-xl)',
          width: '100%',
          maxWidth: maxW,
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: 'var(--shadow-xl)',
          animation: 'fadeIn 0.25s ease'
        }}
      >
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px',
          borderBottom: '1px solid var(--slate-200)',
          position: 'sticky', top: 0, background: 'white', zIndex: 1,
          borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0'
        }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: '600', color: 'var(--teal-800)' }}>
            {title}
          </h3>
          <button
            onClick={onClose}
            style={{
              width: '32px', height: '32px', border: 'none',
              background: 'var(--slate-100)', borderRadius: '50%',
              cursor: 'pointer', fontSize: '1.1rem', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              color: 'var(--slate-500)', transition: 'background 0.2s'
            }}
            onMouseEnter={e => e.target.style.background = 'var(--slate-200)'}
            onMouseLeave={e => e.target.style.background = 'var(--slate-100)'}
          >
            ×
          </button>
        </div>
        <div style={{ padding: '24px' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

// ── Toast / Alert ─────────────────────────────────────────────
export function Alert({ type = 'info', children }) {
  const colors = {
    info:    { bg: '#eff6ff', border: '#bfdbfe', color: '#1d4ed8' },
    success: { bg: '#f0fdf4', border: '#bbf7d0', color: '#15803d' },
    warning: { bg: '#fffbeb', border: '#fed7aa', color: '#b45309' },
    error:   { bg: '#fef2f2', border: '#fecaca', color: '#b91c1c' },
  }[type]

  return (
    <div style={{
      padding: '12px 16px',
      background: colors.bg,
      border: `1px solid ${colors.border}`,
      borderRadius: 'var(--radius-md)',
      color: colors.color,
      fontSize: '0.9rem',
    }}>
      {children}
    </div>
  )
}

// ── StatCard ──────────────────────────────────────────────────
export function StatCard({ label, value, icon, delta, color = 'teal', subtitle }) {
  const colors = {
    teal:   { bg: 'var(--teal-50)', accent: 'var(--teal-600)', icon: 'var(--teal-500)' },
    gold:   { bg: 'var(--gold-100)', accent: 'var(--gold-500)', icon: 'var(--gold-400)' },
    purple: { bg: '#f5f3ff', accent: '#7c3aed', icon: '#8b5cf6' },
    blue:   { bg: '#eff6ff', accent: '#2563eb', icon: '#3b82f6' },
    green:  { bg: '#f0fdf4', accent: '#16a34a', icon: '#22c55e' },
    red:    { bg: '#fef2f2', accent: '#dc2626', icon: '#ef4444' },
  }[color]

  return (
    <div style={{
      background: 'white',
      border: '1px solid var(--slate-200)',
      borderRadius: 'var(--radius-lg)',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      boxShadow: 'var(--shadow-sm)',
      transition: 'box-shadow 0.2s, transform 0.2s',
    }}
    onMouseEnter={e => {
      e.currentTarget.style.boxShadow = 'var(--shadow-md)'
      e.currentTarget.style.transform = 'translateY(-2px)'
    }}
    onMouseLeave={e => {
      e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
      e.currentTarget.style.transform = 'translateY(0)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: '500', color: 'var(--slate-500)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          {label}
        </span>
        {icon && (
          <div style={{
            width: '38px', height: '38px',
            background: colors.bg,
            borderRadius: 'var(--radius-md)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: colors.icon
          }}>
            {icon}
          </div>
        )}
      </div>
      <div>
        <div style={{ fontSize: '1.8rem', fontWeight: '700', fontFamily: 'var(--font-display)', color: 'var(--slate-900)', lineHeight: 1 }}>
          {value}
        </div>
        {subtitle && <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)', marginTop: '4px' }}>{subtitle}</div>}
      </div>
      {delta !== undefined && (
        <div style={{ fontSize: '0.8125rem', color: delta >= 0 ? 'var(--success)' : 'var(--error)', fontWeight: '500' }}>
          {delta >= 0 ? '↑' : '↓'} {Math.abs(delta)}% vs mes anterior
        </div>
      )}
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '60px 20px', gap: '12px',
      color: 'var(--slate-400)', textAlign: 'center'
    }}>
      <div style={{ fontSize: '2.5rem', opacity: 0.5 }}>{icon || '📋'}</div>
      <div style={{ fontWeight: '600', color: 'var(--slate-600)', fontSize: '1rem' }}>{title || 'Sin datos'}</div>
      {description && <p style={{ fontSize: '0.875rem', maxWidth: '320px' }}>{description}</p>}
      {action}
    </div>
  )
}

// ── Avatar ────────────────────────────────────────────────────
export function Avatar({ name, size = 36, color = 'teal' }) {
  const initials = name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'
  const bg = {
    teal: 'var(--teal-100)',
    gold: 'var(--gold-100)',
    purple: '#ede9fe',
    blue: '#dbeafe',
  }[color] || 'var(--teal-100)'
  const fg = {
    teal: 'var(--teal-700)',
    gold: 'var(--gold-500)',
    purple: '#6d28d9',
    blue: '#1d4ed8',
  }[color] || 'var(--teal-700)'

  return (
    <div style={{
      width: size, height: size,
      background: bg, color: fg,
      borderRadius: '50%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.35, fontWeight: '600',
      flexShrink: 0
    }}>
      {initials}
    </div>
  )
}
