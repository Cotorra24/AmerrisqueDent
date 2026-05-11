import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

const ICONS = {
  dashboard: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  patients: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
  dentists: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C9 2 7 4 7 7c0 1.5.5 3 1.5 4L11 18c.5 1 .8 2 1 2h0c.2 0 .5-1 1-2l2.5-7c1-1 1.5-2.5 1.5-4 0-3-2-5-5-5z"/></svg>,
  treatments: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0016.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 002 8.5c0 2.3 1.5 4.05 3 5.5l7 7 7-7z"/></svg>,
  finances: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
  reports: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
}

const NAV_ITEMS = [
  { to: '/admin', end: true, icon: ICONS.dashboard, label: 'Dashboard' },
  { to: '/admin/patients', icon: ICONS.patients, label: 'Pacientes' },
  { to: '/admin/dentists', icon: ICONS.dentists, label: 'Odontólogos' },
  { to: '/admin/treatments', icon: ICONS.treatments, label: 'Tratamientos' },
  { to: '/admin/finances', icon: ICONS.finances, label: 'Finanzas' },
  { to: '/admin/reports', icon: ICONS.reports, label: 'Reportes' },
]

export default function AdminLayout() {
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
