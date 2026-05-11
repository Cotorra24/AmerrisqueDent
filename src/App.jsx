import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import AdminLayout from './components/layout/AdminLayout'
import ReceptionistLayout from './components/layout/ReceptionistLayout'
import DentistLayout from './components/layout/DentistLayout'
import PatientLayout from './components/layout/PatientLayout'
import LoadingScreen from './components/ui/LoadingScreen'

// Admin pages
import AdminDashboard from './pages/admin/Dashboard'
import AdminPatients from './pages/admin/Patients'
import AdminDentists from './pages/admin/Dentists'
import AdminTreatments from './pages/admin/Treatments'
import AdminFinances from './pages/admin/Finances'
import AdminReports from './pages/admin/Reports'

// Receptionist pages
import ReceptionistDashboard from './pages/receptionist/Dashboard'
import ReceptionistAppointments from './pages/receptionist/Appointments'
import ReceptionistPatients from './pages/receptionist/Patients'
import ReceptionistPayments from './pages/receptionist/Payments'
import ReceptionistCalendar from './pages/receptionist/Calendar'

// Dentist pages
import DentistDashboard from './pages/dentist/Dashboard'
import DentistCalendar from './pages/dentist/Calendar'
import DentistPatients from './pages/dentist/Patients'
import DentistClinicalRecord from './pages/dentist/ClinicalRecord'

// Patient pages
import PatientDashboard from './pages/patient/Dashboard'
import PatientAppointments from './pages/patient/Appointments'
import PatientHistory from './pages/patient/History'
import PatientPayments from './pages/patient/Payments'

function ProtectedRoute({ children, allowedRoles }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  // Si el perfil aún no cargó, esperar
  if (!profile) return <LoadingScreen />
  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return <Navigate to={`/${profile.role}`} replace />
  }
  return children
}

export default function App() {
  const { user, profile, loading } = useAuth()

  if (loading) return <LoadingScreen />

  // Ruta raíz: redirigir según rol o al login
  function getRoleRedirect() {
    if (!user) return '/login'
    if (!profile?.role) return '/login'
    return `/${profile.role}`
  }

  return (
    <Routes>
      <Route path="/login" element={
        user && profile?.role ? <Navigate to={`/${profile.role}`} replace /> : <LoginPage />
      } />

      {/* Admin routes */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="patients" element={<AdminPatients />} />
        <Route path="dentists" element={<AdminDentists />} />
        <Route path="treatments" element={<AdminTreatments />} />
        <Route path="finances" element={<AdminFinances />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      {/* Receptionist routes */}
      <Route path="/receptionist" element={
        <ProtectedRoute allowedRoles={['receptionist']}><ReceptionistLayout /></ProtectedRoute>
      }>
        <Route index element={<ReceptionistDashboard />} />
        <Route path="appointments" element={<ReceptionistAppointments />} />
        <Route path="patients" element={<ReceptionistPatients />} />
        <Route path="payments" element={<ReceptionistPayments />} />
        <Route path="calendar" element={<ReceptionistCalendar />} />
      </Route>

      {/* Dentist routes */}
      <Route path="/dentist" element={
        <ProtectedRoute allowedRoles={['dentist']}><DentistLayout /></ProtectedRoute>
      }>
        <Route index element={<DentistDashboard />} />
        <Route path="calendar" element={<DentistCalendar />} />
        <Route path="patients" element={<DentistPatients />} />
        <Route path="clinical-record/:patientId" element={<DentistClinicalRecord />} />
      </Route>

      {/* Patient routes */}
      <Route path="/patient" element={
        <ProtectedRoute allowedRoles={['patient']}><PatientLayout /></ProtectedRoute>
      }>
        <Route index element={<PatientDashboard />} />
        <Route path="appointments" element={<PatientAppointments />} />
        <Route path="history" element={<PatientHistory />} />
        <Route path="payments" element={<PatientPayments />} />
      </Route>

      <Route path="/" element={<Navigate to={getRoleRedirect()} replace />} />
    </Routes>
  )
}
