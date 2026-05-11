import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { Badge, EmptyState, StatCard } from '../../components/ui'
import PageHeader from '../../components/ui/PageHeader'

const STATUS_LABELS = { paid: 'Pagado', pending: 'Pendiente', overdue: 'Vencido', cancelled: 'Cancelado' }
const METHOD_LABELS = { cash: 'Efectivo', card: 'Tarjeta', transfer: 'Transferencia', other: 'Otro' }

export default function PatientPayments() {
  const { profile } = useAuth()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')

  useEffect(() => { if (profile?.id) load() }, [profile])

  async function load() {
    const { data: patient } = await supabase.from('patients').select('id').eq('profile_id', profile.id).single()
    if (!patient) { setLoading(false); return }
    const { data } = await supabase.from('payments')
      .select(`id, amount, payment_method, status, due_date, paid_at, created_at, notes,
        appointments(scheduled_at, treatments_catalog(name))`)
      .eq('patient_id', patient.id).order('created_at', { ascending: false })
    setPayments(data || [])
    setLoading(false)
  }

  const totalPaid = payments.filter(p => p.status === 'paid').reduce((s, p) => s + parseFloat(p.amount), 0)
  const totalPending = payments.filter(p => p.status === 'pending').reduce((s, p) => s + parseFloat(p.amount), 0)
  const totalOverdue = payments.filter(p => p.status === 'overdue').reduce((s, p) => s + parseFloat(p.amount), 0)

  const filtered = tab === 'all' ? payments : payments.filter(p => p.status === tab)

  return (
    <div>
      <PageHeader title="Mis Pagos" subtitle="Estado de cuenta y historial de pagos" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total pagado" value={`C$ ${totalPaid.toLocaleString('es-NI', { minimumFractionDigits: 0 })}`} color="green"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12" /></svg>} />
        <StatCard label="Pendiente" value={`C$ ${totalPending.toLocaleString('es-NI', { minimumFractionDigits: 0 })}`} color="gold"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>} />
        <StatCard label="Vencido" value={`C$ ${totalOverdue.toLocaleString('es-NI', { minimumFractionDigits: 0 })}`} color="red"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>} />
      </div>

      {totalOverdue > 0 && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 'var(--radius-lg)', padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '1.2rem' }}>⚠️</span>
          <div>
            <div style={{ fontWeight: '600', color: '#dc2626', fontSize: '0.9rem' }}>Tienes pagos vencidos</div>
            <div style={{ fontSize: '0.82rem', color: '#b91c1c' }}>Por favor contacta a la clínica para regularizar tu saldo.</div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {[['all', 'Todos'], ['paid', 'Pagados'], ['pending', 'Pendientes'], ['overdue', 'Vencidos']].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} style={{
            padding: '7px 16px', borderRadius: 'var(--radius-full)', border: '1px solid var(--slate-200)',
            cursor: 'pointer', fontFamily: 'var(--font-body)',
            background: tab === v ? 'var(--teal-600)' : 'white',
            color: tab === v ? 'white' : 'var(--slate-600)',
            fontSize: '0.875rem', fontWeight: '500'
          }}>{l}</button>
        ))}
      </div>

      {loading ? <div style={{ padding: '40px', textAlign: 'center', color: 'var(--slate-400)' }}>Cargando...</div>
        : filtered.length === 0
          ? <EmptyState icon="💳" title="Sin registros" description="Tus pagos aparecerán aquí." />
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map(p => (
                <div key={p.id} style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', padding: '16px 20px', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 44, height: 44, background: p.status === 'paid' ? '#ecfdf5' : p.status === 'overdue' ? '#fef2f2' : '#fef3c7', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>
                    {p.status === 'paid' ? '✅' : p.status === 'overdue' ? '🔴' : '🟡'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', fontSize: '0.9375rem', color: 'var(--slate-800)' }}>
                      {p.appointments?.treatments_catalog?.name || 'Servicio dental'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)', marginTop: 2 }}>
                      {METHOD_LABELS[p.payment_method] || '—'} · {new Date(p.paid_at || p.created_at).toLocaleDateString('es-NI', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                    {p.due_date && p.status !== 'paid' && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--error)', fontWeight: '600', marginTop: 2 }}>
                        Vence: {new Date(p.due_date).toLocaleDateString('es-NI')}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: '700', fontSize: '1.05rem', color: p.status === 'paid' ? 'var(--success)' : p.status === 'overdue' ? 'var(--error)' : 'var(--warning)' }}>
                      C$ {parseFloat(p.amount).toLocaleString()}
                    </div>
                    <Badge variant={p.status}>{STATUS_LABELS[p.status]}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )
      }
    </div>
  )
}
