export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: '28px',
      gap: '16px',
      flexWrap: 'wrap'
    }}>
      <div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.6rem',
          fontWeight: '700',
          color: 'var(--teal-900)',
          marginBottom: subtitle ? '4px' : 0
        }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>{subtitle}</p>
        )}
      </div>
      {actions && (
        <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
          {actions}
        </div>
      )}
    </div>
  )
}
