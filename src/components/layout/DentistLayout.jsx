import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

const ICONS = {
  dashboard: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  calendar: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  patients: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>,
}

const NAV_ITEMS = [
  { to: '/dentist', end: true, icon: ICONS.dashboard, label: 'Mi Panel' },
  { to: '/dentist/calendar', icon: ICONS.calendar, label: 'Mi Agenda' },
  { to: '/dentist/patients', icon: ICONS.patients, label: 'Mis Pacientes' },
]

export default function DentistLayout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar navItems={NAV_ITEMS} />
      <main style={{ flex: 1, overflow: 'auto', padding: '32px', background: 'var(--slate-50)' }}>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
