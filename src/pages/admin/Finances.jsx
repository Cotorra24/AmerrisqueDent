import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { StatCard, Badge, EmptyState, Avatar } from '../../components/ui'
import PageHeader from '../../components/ui/PageHeader'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts'

export default function AdminFinances() {
  const [payments, setPayments] = useState([])
  const [stats, setStats] = useState({ paid: 0, pending: 0, overdue: 0, total: 0 })
  const [loading, setLoading] = useState(true)
  const [dateFilter, setDateFilter] = useState('month')

  useEffect(() => { loadFinances() }, [dateFilter])

  async function loadFinances() {
    setLoading(true)
    let from = new Date()
    if (dateFilter === 'week') from.setDate(from.getDate() - 7)
    else if (dateFilter === 'month') from.setMonth(from.getMonth() - 1)
    else if (dateFilter === 'year') from.setFullYear(from.getFullYear() - 1)

    const { data } = await supabase
      .from('payments')
      .select(`id, amount, payment_method, status, due_date, paid_at, created_at, notes,
        patients(profiles(full_name)),
        appointments(scheduled_at, treatments_catalog(name))
      `)
      .gte('created_at', from.toISOString())
      .order('created_at', { ascending: false })

    const all = data || []
    setPayments(all)
    setStats({
      paid: all.filter(p => p.status === 'paid').reduce((s, p) => s + parseFloat(p.amount), 0),
      pending: all.filter(p => p.status === 'pending').reduce((s, p) => s + parseFloat(p.amount), 0),
      overdue: all.filter(p => p.status === 'overdue').reduce((s, p) => s + parseFloat(p.amount), 0),
      total: all.length
    })
    setLoading(false)
  }

  const STATUS_LABELS = { paid: 'Pagado', pending: 'Pendiente', overdue: 'Vencido', cancelled: 'Cancelado' }
  const METHOD_LABELS = { cash: 'Efectivo', card: 'Tarjeta', transfer: 'Transferencia', other: 'Otro' }

  // Simple daily grouping for chart
  const byDay = payments.slice(0, 30).reduce((acc, p) => {
    const day = new Date(p.created_at).toLocaleDateString('es-NI', { day: '2-digit', month: 'short' })
    if (!acc[day]) acc[day] = 0
    if (p.status === 'paid') acc[day] += parseFloat(p.amount)
    return acc
  }, {})
  const chartData = Object.entries(byDay).reverse().map(([day, amount]) => ({ day, amount }))

  return (
    <div>
      <PageHeader title="Control Financiero" subtitle="Ingresos, cobros pendientes y análisis" actions={
        <div style={{ display: 'flex', gap: '4px' }}>
          {[['week','Semana'],['month','Mes'],['year','Año']].map(([v, l]) => (
            <button key={v} onClick={() => setDateFilter(v)} style={{
              padding: '7px 14px', borderRadius: 'var(--radius-md)', border: 'none', cursor: 'pointer',
              background: dateFilter === v ? 'var(--teal-600)' : 'white', color: dateFilter === v ? 'white' : 'var(--slate-600)',
              fontSize: '0.875rem', fontWeight: '500', border: '1px solid var(--slate-200)', fontFamily: 'var(--font-body)'
            }}>{l}</button>
          ))}
        </div>
      } />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <StatCard label="Ingresos cobrados" value={`C$ ${stats.paid.toLocaleString('es-NI', { minimumFractionDigits: 0 })}`} color="green"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>} />
        <StatCard label="Cobros pendientes" value={`C$ ${stats.pending.toLocaleString('es-NI', { minimumFractionDigits: 0 })}`} color="gold"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>} />
        <StatCard label="Cobros vencidos" value={`C$ ${stats.overdue.toLocaleString('es-NI', { minimumFractionDigits: 0 })}`} color="red"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>} />
        <StatCard label="Total transacciones" value={stats.total} color="teal"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>} />
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '24px', border: '1px solid var(--slate-200)', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ marginBottom: '20px', fontFamily: 'var(--font-display)', color: 'var(--teal-800)' }}>Ingresos por día</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9ca3af' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={v => `C$${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [`C$ ${v.toLocaleString()}`, 'Ingresos']} />
              <Bar dataKey="amount" fill="#2a837d" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Table */}
      <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--slate-100)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--teal-800)' }}>Historial de pagos</h3>
        </div>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--slate-400)' }}>Cargando...</div>
        ) : payments.length === 0 ? (
          <EmptyState icon="💳" title="Sin pagos registrados" description="Los pagos aparecerán aquí cuando sean registrados por recepción." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--slate-50)' }}>
                  {['Paciente','Tratamiento','Monto','Método','Estado','Fecha'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.78rem', fontWeight: '600', color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id} style={{ borderTop: '1px solid var(--slate-100)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--slate-50)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Avatar name={p.patients?.profiles?.full_name} size={30} />
                        <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{p.patients?.profiles?.full_name || '—'}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '0.875rem', color: 'var(--slate-600)' }}>{p.appointments?.treatments_catalog?.name || 'General'}</td>
                    <td style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--teal-700)' }}>C$ {parseFloat(p.amount).toLocaleString()}</td>
                    <td style={{ padding: '12px 16px', fontSize: '0.875rem', color: 'var(--slate-600)' }}>{METHOD_LABELS[p.payment_method] || p.payment_method || '—'}</td>
                    <td style={{ padding: '12px 16px' }}><Badge variant={p.status}>{STATUS_LABELS[p.status] || p.status}</Badge></td>
                    <td style={{ padding: '12px 16px', fontSize: '0.8rem', color: 'var(--slate-400)' }}>
                      {new Date(p.paid_at || p.created_at).toLocaleDateString('es-NI')}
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
