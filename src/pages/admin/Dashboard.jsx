import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { StatCard, Card, Badge, EmptyState, Avatar } from '../../components/ui'
import PageHeader from '../../components/ui/PageHeader'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const MONTH_NAMES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']

export default function AdminDashboard() {
  const [stats, setStats] = useState({ patients: 0, appointments: 0, revenue: 0, pending: 0 })
  const [recentAppointments, setRecentAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    try {
      const [patientsRes, apptRes, paymentsRes, pendingRes, recentApptRes] = await Promise.all([
        supabase.from('patients').select('id', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('appointments').select('id', { count: 'exact', head: true }).gte('scheduled_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
        supabase.from('payments').select('amount').eq('status', 'paid').gte('created_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
        supabase.from('payments').select('amount').eq('status', 'pending'),
        supabase.from('appointments').select(`
          id, scheduled_at, status, reason,
          patients(profiles(full_name)),
          dentists(profiles(full_name))
        `).order('scheduled_at', { ascending: false }).limit(6)
      ])

      const revenue = paymentsRes.data?.reduce((s, p) => s + parseFloat(p.amount || 0), 0) || 0
      const pending = pendingRes.data?.reduce((s, p) => s + parseFloat(p.amount || 0), 0) || 0

      setStats({
        patients: patientsRes.count || 0,
        appointments: apptRes.count || 0,
        revenue,
        pending
      })
      setRecentAppointments(recentApptRes.data || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  // Mock chart data (would be real in production)
  const revenueData = MONTH_NAMES.slice(0, new Date().getMonth() + 1).map((m, i) => ({
    month: m,
    ingresos: Math.floor(Math.random() * 40000) + 20000,
    citas: Math.floor(Math.random() * 50) + 20
  }))

  const treatmentData = [
    { name: 'Limpieza', value: 30 },
    { name: 'Ortodoncia', value: 22 },
    { name: 'Extracción', value: 18 },
    { name: 'Endodoncia', value: 15 },
    { name: 'Otros', value: 15 },
  ]
  const COLORS = ['#2a837d', '#c9a227', '#7c3aed', '#2563eb', '#9ca3af']

  const STATUS_LABELS = {
    scheduled: 'Programada',
    confirmed: 'Confirmada',
    in_progress: 'En curso',
    completed: 'Completada',
    cancelled: 'Cancelada',
    no_show: 'No asistió'
  }

  if (loading) return <div style={{ color: 'var(--slate-400)', padding: '40px' }}>Cargando...</div>

  return (
    <div>
      <PageHeader
        title="Panel Administrativo"
        subtitle={`${new Date().toLocaleDateString('es-NI', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`}
      />

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <StatCard
          label="Pacientes activos"
          value={stats.patients.toLocaleString()}
          color="teal"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>}
          delta={8}
        />
        <StatCard
          label="Citas este mes"
          value={stats.appointments.toLocaleString()}
          color="blue"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>}
          delta={12}
        />
        <StatCard
          label="Ingresos del mes"
          value={`C$ ${stats.revenue.toLocaleString('es-NI', { minimumFractionDigits: 0 })}`}
          color="gold"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>}
          delta={5}
        />
        <StatCard
          label="Cobros pendientes"
          value={`C$ ${stats.pending.toLocaleString('es-NI', { minimumFractionDigits: 0 })}`}
          color="red"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>}
        />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', marginBottom: '28px' }}>
        {/* Revenue chart */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '24px', border: '1px solid var(--slate-200)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ marginBottom: '20px', fontFamily: 'var(--font-display)', color: 'var(--teal-800)' }}>Ingresos mensuales</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2a837d" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#2a837d" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={v => `C$${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`C$ ${v.toLocaleString()}`, 'Ingresos']} />
              <Area type="monotone" dataKey="ingresos" stroke="#2a837d" strokeWidth={2} fill="url(#colorIngresos)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '24px', border: '1px solid var(--slate-200)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ marginBottom: '16px', fontFamily: 'var(--font-display)', color: 'var(--teal-800)' }}>Tratamientos</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={treatmentData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                {treatmentData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => [`${v}%`, '']} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
            {treatmentData.map((d, i) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--slate-600)' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i], flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{d.name}</span>
                <span style={{ fontWeight: '600', color: 'var(--slate-800)' }}>{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent appointments */}
      <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--slate-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--teal-800)' }}>Citas recientes</h3>
        </div>
        {recentAppointments.length === 0 ? (
          <EmptyState icon="📅" title="Sin citas registradas" description="Las citas aparecerán aquí una vez agendadas" />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--slate-50)' }}>
                  {['Paciente','Odontólogo','Fecha y hora','Motivo','Estado'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.78rem', fontWeight: '600', color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((apt, i) => (
                  <tr key={apt.id} style={{ borderTop: '1px solid var(--slate-100)', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--slate-50)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Avatar name={apt.patients?.profiles?.full_name} size={32} />
                        <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{apt.patients?.profiles?.full_name || '—'}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '0.9rem', color: 'var(--slate-600)' }}>{apt.dentists?.profiles?.full_name || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: '0.875rem', color: 'var(--slate-600)' }}>
                      {new Date(apt.scheduled_at).toLocaleDateString('es-NI', { day: '2-digit', month: 'short' })} —{' '}
                      {new Date(apt.scheduled_at).toLocaleTimeString('es-NI', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '0.875rem', color: 'var(--slate-600)', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{apt.reason || '—'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <Badge variant={apt.status}>{STATUS_LABELS[apt.status] || apt.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
