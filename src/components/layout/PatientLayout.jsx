import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

const ICONS = {
  home: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  appointments: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  history: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  payments: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
}

const NAV_ITEMS = [
  { to: '/patient', end: true, icon: ICONS.home, label: 'Inicio' },
  { to: '/patient/appointments', icon: ICONS.appointments, label: 'Mis Citas' },
  { to: '/patient/history', icon: ICONS.history, label: 'Historial Clínico' },
  { to: '/patient/payments', icon: ICONS.payments, label: 'Mis Pagos' },
]

export default function PatientLayout() {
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
