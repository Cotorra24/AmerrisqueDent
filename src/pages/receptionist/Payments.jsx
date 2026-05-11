import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, Modal, Input, Select, Textarea, EmptyState, Avatar, Alert, StatCard } from '../../components/ui'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'

const STATUS_LABELS = { paid:'Pagado', pending:'Pendiente', overdue:'Vencido', cancelled:'Cancelado' }
const METHOD_LABELS = { cash:'Efectivo', card:'Tarjeta', transfer:'Transferencia', other:'Otro' }

export default function ReceptionistPayments() {
  const [payments, setPayments] = useState([])
  const [patients, setPatients] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [form, setForm] = useState({ patient_id:'', appointment_id:'', amount:'', payment_method:'cash', status:'paid', due_date:'', notes:'' })

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    setLoading(true)
    const [payRes, patsRes] = await Promise.all([
      supabase.from('payments').select(`id, amount, payment_method, status, due_date, paid_at, created_at, notes,
        patients(id, profiles(full_name)),
        appointments(id, scheduled_at, treatments_catalog(name))
      `).order('created_at', { ascending:false }),
      supabase.from('patients').select('id, profiles(full_name)').eq('is_active', true)
    ])
    setPayments(payRes.data || [])
    setPatients(patsRes.data || [])
    setLoading(false)
  }

  async function loadPatientAppts(patientId) {
    const { data } = await supabase.from('appointments').select('id, scheduled_at, treatments_catalog(name)')
      .eq('patient_id', patientId).eq('status', 'completed').order('scheduled_at', { ascending:false })
    setAppointments(data || [])
  }

  function openCreate() {
    setForm({ patient_id:'', appointment_id:'', amount:'', payment_method:'cash', status:'paid', due_date:'', notes:'' })
    setAppointments([])
    setShowModal(true)
  }

  async function handleSave() {
    if (!form.patient_id || !form.amount) { setMsg({ type:'error', text:'Selecciona paciente e ingresa el monto.' }); return }
    setSaving(true)
    const { error } = await supabase.from('payments').insert({
      patient_id: form.patient_id,
      appointment_id: form.appointment_id || null,
      amount: parseFloat(form.amount),
      payment_method: form.payment_method,
      status: form.status,
      due_date: form.due_date || null,
      paid_at: form.status === 'paid' ? new Date().toISOString() : null,
      notes: form.notes
    })
    setSaving(false)
    if (error) { setMsg({ type:'error', text:'Error: ' + error.message }); return }
    setShowModal(false)
    setMsg({ type:'success', text:'Pago registrado correctamente.' })
    loadAll()
    setTimeout(() => setMsg(null), 3000)
  }

  async function markPaid(id) {
    await supabase.from('payments').update({ status:'paid', paid_at: new Date().toISOString() }).eq('id', id)
    loadAll()
  }

  const filtered = statusFilter === 'all' ? payments : payments.filter(p => p.status === statusFilter)
  const totalPaid = payments.filter(p=>p.status==='paid').reduce((s,p)=>s+parseFloat(p.amount),0)
  const totalPending = payments.filter(p=>p.status==='pending').reduce((s,p)=>s+parseFloat(p.amount),0)
  const totalOverdue = payments.filter(p=>p.status==='overdue').reduce((s,p)=>s+parseFloat(p.amount),0)

  return (
    <div>
      <PageHeader title="Registro de Pagos" subtitle="Control de cobros y estado de cuenta"
        actions={<Button onClick={openCreate}>+ Registrar pago</Button>}
      />

      {msg && <div style={{ marginBottom:'16px' }}><Alert type={msg.type}>{msg.text}</Alert></div>}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:'16px', marginBottom:'24px' }}>
        <StatCard label="Total cobrado" value={`C$ ${totalPaid.toLocaleString('es-NI',{minimumFractionDigits:0})}`} color="green"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>} />
        <StatCard label="Pendiente" value={`C$ ${totalPending.toLocaleString('es-NI',{minimumFractionDigits:0})}`} color="gold"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>} />
        <StatCard label="Vencido" value={`C$ ${totalOverdue.toLocaleString('es-NI',{minimumFractionDigits:0})}`} color="red"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>} />
      </div>

      {/* Filter tabs */}
      <div style={{ display:'flex', gap:'6px', marginBottom:'16px' }}>
        {[['all','Todos'],['paid','Pagados'],['pending','Pendientes'],['overdue','Vencidos']].map(([v,l]) => (
          <button key={v} onClick={() => setStatusFilter(v)} style={{
            padding:'7px 16px', borderRadius:'var(--radius-full)', border:'none', cursor:'pointer', fontFamily:'var(--font-body)',
            background: statusFilter === v ? 'var(--teal-600)' : 'white', color: statusFilter === v ? 'white' : 'var(--slate-600)',
            fontSize:'0.875rem', fontWeight:'500', border:'1px solid var(--slate-200)'
          }}>{l}</button>
        ))}
      </div>

      <div style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)', overflow:'hidden' }}>
        {loading ? <div style={{ padding:'40px', textAlign:'center', color:'var(--slate-400)' }}>Cargando...</div>
        : filtered.length === 0 ? <EmptyState icon="💳" title="Sin pagos" description="Los pagos registrados aparecerán aquí." action={<Button onClick={openCreate}>Registrar pago</Button>} />
        : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ background:'var(--slate-50)' }}>
                  {['Paciente','Tratamiento','Monto','Método','Estado','Fecha','Acciones'].map(h => (
                    <th key={h} style={{ padding:'10px 16px', textAlign:'left', fontSize:'0.78rem', fontWeight:'600', color:'var(--slate-500)', textTransform:'uppercase', letterSpacing:'0.05em', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} style={{ borderTop:'1px solid var(--slate-100)' }}
                    onMouseEnter={e => e.currentTarget.style.background='var(--slate-50)'}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}
                  >
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                        <Avatar name={p.patients?.profiles?.full_name} size={30} />
                        <span style={{ fontSize:'0.875rem', fontWeight:'500' }}>{p.patients?.profiles?.full_name || '—'}</span>
                      </div>
                    </td>
                    <td style={{ padding:'12px 16px', fontSize:'0.875rem', color:'var(--slate-600)' }}>{p.appointments?.treatments_catalog?.name || 'General'}</td>
                    <td style={{ padding:'12px 16px', fontWeight:'700', color:'var(--teal-700)', fontSize:'0.95rem' }}>C$ {parseFloat(p.amount).toLocaleString()}</td>
                    <td style={{ padding:'12px 16px', fontSize:'0.875rem', color:'var(--slate-600)' }}>{METHOD_LABELS[p.payment_method] || '—'}</td>
                    <td style={{ padding:'12px 16px' }}><Badge variant={p.status}>{STATUS_LABELS[p.status]}</Badge></td>
                    <td style={{ padding:'12px 16px', fontSize:'0.8rem', color:'var(--slate-400)' }}>
                      {new Date(p.paid_at || p.created_at).toLocaleDateString('es-NI')}
                      {p.due_date && p.status !== 'paid' && <div style={{ color:'var(--error)', fontSize:'0.75rem' }}>Vence: {new Date(p.due_date).toLocaleDateString('es-NI')}</div>}
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      {p.status === 'pending' && <Button size="sm" variant="outline" onClick={() => markPaid(p.id)}>Marcar pagado</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Registrar Pago">
        <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          <Select label="Paciente *" value={form.patient_id} onChange={e => { setForm(f=>({...f, patient_id:e.target.value, appointment_id:''})); if(e.target.value) loadPatientAppts(e.target.value) }}>
            <option value="">Seleccionar paciente</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.profiles?.full_name}</option>)}
          </Select>
          {appointments.length > 0 && (
            <Select label="Cita asociada" value={form.appointment_id} onChange={e => setForm(f=>({...f, appointment_id:e.target.value}))}>
              <option value="">Sin cita específica</option>
              {appointments.map(a => <option key={a.id} value={a.id}>{new Date(a.scheduled_at).toLocaleDateString('es-NI')} — {a.treatments_catalog?.name || 'Consulta'}</option>)}
            </Select>
          )}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
            <Input label="Monto (C$) *" type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm(f=>({...f, amount:e.target.value}))} />
            <Select label="Método de pago" value={form.payment_method} onChange={e => setForm(f=>({...f, payment_method:e.target.value}))}>
              <option value="cash">Efectivo</option>
              <option value="card">Tarjeta</option>
              <option value="transfer">Transferencia</option>
              <option value="other">Otro</option>
            </Select>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
            <Select label="Estado" value={form.status} onChange={e => setForm(f=>({...f, status:e.target.value}))}>
              <option value="paid">Pagado</option>
              <option value="pending">Pendiente</option>
              <option value="overdue">Vencido</option>
            </Select>
            {form.status !== 'paid' && <Input label="Fecha de vencimiento" type="date" value={form.due_date} onChange={e => setForm(f=>({...f, due_date:e.target.value}))} />}
          </div>
          <Textarea label="Notas" rows={2} value={form.notes} onChange={e => setForm(f=>({...f, notes:e.target.value}))} />
        </div>
        <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'20px' }}>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button loading={saving} onClick={handleSave}>Registrar pago</Button>
        </div>
      </Modal>
    </div>
  )
}
