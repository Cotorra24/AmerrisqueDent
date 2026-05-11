import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import styles from './Sidebar.module.css'

const TOOTH_ICON = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M12 2C8.5 2 5 5 5 9c0 2 .8 4 2 5.5l2 7c.3.8.8 1.5 1.5 1.5h3c.7 0 1.2-.7 1.5-1.5l2-7C18.2 13 19 11 19 9c0-4-3.5-7-7-7z"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 9c0-1.7 1.3-3 3-3s3 1.3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
)

export default function Sidebar({ navItems }) {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const ROLE_LABELS = { admin: 'Administrador', receptionist: 'Recepcionista', dentist: 'Odontólogo', patient: 'Paciente' }

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoIcon}>{TOOTH_ICON}</div>
        <div>
          <div className={styles.logoName}>Amerrisque</div>
          <div className={styles.logoDental}>Dental</div>
        </div>
      </div>

      {/* User info */}
      <div className={styles.userCard}>
        <div className={styles.avatar}>
          {profile?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'}
        </div>
        <div className={styles.userInfo}>
          <div className={styles.userName}>{profile?.full_name}</div>
          <div className={styles.userRole}>{ROLE_LABELS[profile?.role] || profile?.role}</div>
        </div>
      </div>

      {/* Nav */}
      <nav className={styles.nav}>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [styles.navItem, isActive && styles.active].filter(Boolean).join(' ')
            }
          >
            <span className={styles.navIcon}>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Sign out */}
      <button className={styles.signOut} onClick={handleSignOut}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
        </svg>
        Cerrar sesión
      </button>
    </aside>
  )
}
