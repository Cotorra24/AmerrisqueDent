import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) {
      setError('Credenciales incorrectas. Por favor intente nuevamente.')
    }
  }

  return (
    <div className={styles.page}>
      {/* Left panel */}
      <div className={styles.left}>
        <div className={styles.leftContent}>
          <div className={styles.toothIcon}>
            <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M30 4C20 4 12 11 12 20c0 5 2 9.5 5 13l5 19c.8 2.5 2 4 3 4h0c1 0 2.2-1.5 3-4l5-19c3-3.5 5-8 5-13 0-9-8-16-18-16z"
                fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
              <circle cx="23" cy="19" r="2.5" fill="rgba(255,255,255,0.7)" />
              <circle cx="37" cy="19" r="2.5" fill="rgba(255,255,255,0.7)" />
              <path d="M22 26c2 3 14 3 16 0" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className={styles.clinicName}>Amerrisque Dental</h1>
          <p className={styles.tagline}>Sistema de Gestión Integral</p>
          <div className={styles.features}>
            {[
              ['🗓️', 'Gestión de citas en tiempo real'],
              ['📋', 'Historiales clínicos digitales'],
              ['💳', 'Control de pagos y finanzas'],
              ['📊', 'Reportes e indicadores KPI'],
            ].map(([emoji, text]) => (
              <div key={text} className={styles.feature}>
                <span>{emoji}</span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.leftDecor} />
      </div>

      {/* Right panel - form */}
      <div className={styles.right}>
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <h2>Bienvenido</h2>
            <p>Ingresa tus credenciales para acceder al sistema</p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label>Correo electrónico</label>
              <div className={styles.inputWrapper}>
                <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="usuario@amerrisque.com"
                  required
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label>Contraseña</label>
              <div className={styles.inputWrapper}>
                <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className={styles.input}
                />
              </div>
            </div>

            {error && (
              <div className={styles.error}>{error}</div>
            )}

            <button type="submit" disabled={loading} className={styles.submitBtn}>
              {loading ? (
                <><span className={styles.spinner} /> Iniciando sesión...</>
              ) : (
                <>Ingresar al sistema <span>→</span></>
              )}
            </button>
          </form>

          <div className={styles.demoInfo}>

          </div>
        </div>
      </div>
    </div>
  )
}
