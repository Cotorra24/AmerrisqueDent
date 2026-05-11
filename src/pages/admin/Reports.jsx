import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { StatCard, Card, EmptyState } from '../../components/ui'
import PageHeader from '../../components/ui/PageHeader'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts'

const COLORS = ['#2a837d','#c9a227','#7c3aed','#2563eb','#ef4444','#10b981','#f59e0b','#6b7280']

export default function AdminReports() {
  const [data, setData] = useState({ appointments: [], payments: [], treatments: [] })
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('month')

  useEffect(() => { loadReports() }, [period])

  async function loadReports() {
    setLoading(true)
    let from = new Date()
    if (period === 'week') from.setDate(from.getDate() - 7)
    else if (period === 'month') from.setMonth(from.getMonth() - 1)
    else from.setFullYear(from.getFullYear() - 1)

    const [apptRes, payRes] = await Promise.all([
      supabase.from('appointments').select('id, scheduled_at, status, treatments_catalog(name, category)').gte('scheduled_at', from.toISOString()),
      supabase.from('payments').select('id, amount, status, created_at, payment_method').gte('created_at', from.toISOString())
    ])

    setData({ appointments: apptRes.data || [], payments: payRes.data || [] })
    setLoading(false)
  }

  // Citas por estado
  const byStatus = (data.appointments || []).reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1; return acc
  }, {})
  const statusData = Object.entries(byStatus).map(([name, value]) => ({ name: { scheduled:'Programadas', confirmed:'Confirmadas', completed:'Completadas', cancelled:'Canceladas', no_show:'No asistió' }[name] || name, value }))

  // Tratamientos más realizados
  const byTreatment = (data.appointments || []).reduce((acc, a) => {
    const n = a.treatments_catalog?.name || 'Sin especificar'
    acc[n] = (acc[n] || 0) + 1; return acc
  }, {})
  const treatData = Object.entries(byTreatment).sort((a,b) => b[1]-a[1]).slice(0,8).map(([name, value]) => ({ name, value }))

  // Ingresos por método de pago
  const byMethod = (data.payments || []).filter(p => p.status === 'paid').reduce((acc, p) => {
    const m = { cash:'Efectivo', card:'Tarjeta', transfer:'Transferencia', other:'Otro' }[p.payment_method] || 'Otro'
    acc[m] = (acc[m] || 0) + parseFloat(p.amount); return acc
  }, {})
  const methodData = Object.entries(byMethod).map(([name, value]) => ({ name, value }))

  const totalIncome = (data.payments || []).filter(p => p.status === 'paid').reduce((s, p) => s + parseFloat(p.amount), 0)
  const totalPending = (data.payments || []).filter(p => p.status === 'pending').reduce((s, p) => s + parseFloat(p.amount), 0)
  const completedAppts = (data.appointments || []).filter(a => a.status === 'completed').length
  const cancelledAppts = (data.appointments || []).filter(a => a.status === 'cancelled').length

  return (
    <div>
      <PageHeader title="Reportes & KPIs" subtitle="Análisis del rendimiento de la clínica"
        actions={
          <div style={{ display: 'flex', gap: '4px' }}>
            {[['week','Semana'],['month','Mes'],['year','Año']].map(([v,l]) => (
              <button key={v} onClick={() => setPeriod(v)} style={{
                padding: '7px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--slate-200)',
                cursor: 'pointer', background: period === v ? 'var(--teal-600)' : 'white',
                color: period === v ? 'white' : 'var(--slate-600)', fontSize: '0.875rem', fontWeight: '500', fontFamily: 'var(--font-body)'
              }}>{l}</button>
            ))}
          </div>
        }
      />

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <StatCard label="Total citas" value={data.appointments.length} color="teal"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>} />
        <StatCard label="Citas completadas" value={completedAppts} color="green"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>} />
        <StatCard label="Ingresos cobrados" value={`C$ ${totalIncome.toLocaleString('es-NI',{minimumFractionDigits:0})}`} color="gold"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>} />
        <StatCard label="Pendiente de cobro" value={`C$ ${totalPending.toLocaleString('es-NI',{minimumFractionDigits:0})}`} color="red"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Citas por estado */}
        <div style={{ background:'white', borderRadius:'var(--radius-lg)', padding:'24px', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)' }}>
          <h3 style={{ marginBottom:'20px', fontFamily:'var(--font-display)', color:'var(--teal-800)' }}>Citas por estado</h3>
          {statusData.length === 0 ? <EmptyState icon="📅" title="Sin datos" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                  {statusData.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Métodos de pago */}
        <div style={{ background:'white', borderRadius:'var(--radius-lg)', padding:'24px', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)' }}>
          <h3 style={{ marginBottom:'20px', fontFamily:'var(--font-display)', color:'var(--teal-800)' }}>Métodos de pago</h3>
          {methodData.length === 0 ? <EmptyState icon="💳" title="Sin pagos" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={methodData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize:11, fill:'#9ca3af' }} tickFormatter={v => `C$${(v/1000).toFixed(0)}k`} />
                <YAxis dataKey="name" type="category" width={80} tick={{ fontSize:12, fill:'#6b7280' }} />
                <Tooltip formatter={v => [`C$ ${v.toLocaleString()}`, 'Ingreso']} />
                <Bar dataKey="value" fill="#c9a227" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Tratamientos más realizados */}
      <div style={{ background:'white', borderRadius:'var(--radius-lg)', padding:'24px', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)' }}>
        <h3 style={{ marginBottom:'20px', fontFamily:'var(--font-display)', color:'var(--teal-800)' }}>Tratamientos más frecuentes</h3>
        {treatData.length === 0 ? <EmptyState icon="🦷" title="Sin datos de tratamientos" /> : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={treatData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize:11, fill:'#9ca3af' }} />
              <YAxis tick={{ fontSize:11, fill:'#9ca3af' }} allowDecimals={false} />
              <Tooltip formatter={v => [v, 'Citas']} />
              <Bar dataKey="value" fill="#2a837d" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
