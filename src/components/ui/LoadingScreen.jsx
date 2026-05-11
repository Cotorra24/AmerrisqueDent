import styles from './LoadingScreen.module.css'

export default function LoadingScreen() {
  return (
    <div className={styles.container}>
      <div className={styles.logo}>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <path d="M24 4C16 4 10 10 10 18c0 4 1.5 8 4 11l4 12c0.5 1.5 1.5 3 3 3h6c1.5 0 2.5-1.5 3-3l4-12c2.5-3 4-7 4-11C38 10 32 4 24 4z"
            fill="var(--teal-500)" opacity="0.2"/>
          <path d="M24 4C16 4 10 10 10 18c0 4 1.5 8 4 11l4 12c0.5 1.5 1.5 3 3 3h6c1.5 0 2.5-1.5 3-3l4-12c2.5-3 4-7 4-11C38 10 32 4 24 4z"
            stroke="var(--teal-500)" strokeWidth="2" fill="none"/>
          <circle cx="20" cy="16" r="2" fill="var(--teal-400)"/>
          <circle cx="28" cy="16" r="2" fill="var(--teal-400)"/>
        </svg>
      </div>
      <div className={styles.spinner} />
      <p className={styles.text}>Cargando Amerrisque Dental...</p>
    </div>
  )
}
