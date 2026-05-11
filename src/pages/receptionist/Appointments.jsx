import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, Modal, Input, Select, Textarea, EmptyState, Avatar, Alert } from '../../components/ui'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'

const STATUS_LABELS = { scheduled:'Programada', confirmed:'Confirmada', in_progress:'En curso', completed:'Completada', cancelled:'Cancelada', no_show:'No asistió' }

export default function ReceptionistAppointments() {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [dentists, setDentists] = useState([])
  const [treatments, setTreatments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [form, setForm] = useState({ patient_id:'', dentist_id:'', treatment_catalog_id:'', scheduled_at:'', duration_minutes:'60', reason:'', notes:'' })

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    setLoading(true)
    const [apptRes, patsRes, dentRes, treatRes] = await Promise.all([
      supabase.from('appointments').select(`id, scheduled_at, status, reason, duration_minutes,
        patients(id, profiles(full_name, phone)),
        dentists(id, profiles(full_name)),
        treatments_catalog(id, name, price)
      `).order('scheduled_at', { ascending: false }).limit(100),
      supabase.from('patients').select('id, profiles(full_name, phone)').eq('is_active', true),
      supabase.from('dentists').select('id, profiles(full_name), specialty').eq('is_active', true),
      supabase.from('treatments_catalog').select('id, name, price, duration_minutes').eq('is_active', true)
    ])
    setAppointments(apptRes.data || [])
    setPatients(patsRes.data || [])
    setDentists(dentRes.data || [])
    setTreatments(treatRes.data || [])
    setLoading(false)
  }

  function openCreate() {
    const now = new Date()
    now.setMinutes(0,0,0)
    now.setHours(now.getHours() + 1)
    setForm({ patient_id:'', dentist_id:'', treatment_catalog_id:'', scheduled_at: now.toISOString().slice(0,16), duration_minutes:'60', reason:'', notes:'' })
    setShowModal(true)
  }

  async function handleSave() {
    if (!form.patient_id || !form.dentist_id || !form.scheduled_at) {
      setMsg({ type:'error', text:'Completa paciente, odontólogo y fecha/hora.' }); return
    }
    setSaving(true)
    const { error } = await supabase.from('appointments').insert({
      patient_id: form.patient_id,
      dentist_id: form.dentist_id,
      treatment_catalog_id: form.treatment_catalog_id || null,
      scheduled_at: new Date(form.scheduled_at).toISOString(),
      duration_minutes: parseInt(form.duration_minutes),
      reason: form.reason,
      notes: form.notes,
      status: 'scheduled'
    })
    setSaving(false)
    if (error) { setMsg({ type:'error', text:'Error al guardar: ' + error.message }); return }
    setShowModal(false)
    setMsg({ type:'success', text:'Cita agendada correctamente.' })
    loadAll()
    setTimeout(() => setMsg(null), 3000)
  }

  async function cancelAppt(id) {
    if (!confirm('¿Cancelar esta cita?')) return
    await supabase.from('appointments').update({ status:'cancelled' }).eq('id', id)
    loadAll()
  }

  async function confirmAppt(id) {
    await supabase.from('appointments').update({ status:'confirmed' }).eq('id', id)
    loadAll()
  }

  const filtered = appointments.filter(a => {
    const name = a.patients?.profiles?.full_name?.toLowerCase() || ''
    const dentist = a.dentists?.profiles?.full_name?.toLowerCase() || ''
    const q = search.toLowerCase()
    const matchSearch = name.includes(q) || dentist.includes(q)
    const matchStatus = statusFilter === 'all' || a.status === statusFilter
    return matchSearch && matchStatus
  })

  return (
    <div>
      <PageHeader title="Gestión de Citas" subtitle={`${appointments.length} citas registradas`}
        actions={<Button onClick={openCreate}>+ Nueva cita</Button>}
      />

      {msg && <div style={{ marginBottom:'16px' }}><Alert type={msg.type}>{msg.text}</Alert></div>}

      {/* Filters */}
      <div style={{ display:'flex', gap:'12px', marginBottom:'20px', flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:'200px', position:'relative' }}>
          <svg style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--slate-400)' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar paciente u odontólogo..."
            style={{ width:'100%', padding:'10px 14px 10px 38px', border:'1.5px solid var(--slate-300)', borderRadius:'var(--radius-md)', fontSize:'0.9375rem', outline:'none', background:'white' }}
          />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          style={{ padding:'10px 14px', border:'1.5px solid var(--slate-300)', borderRadius:'var(--radius-md)', fontSize:'0.9375rem', outline:'none', background:'white', cursor:'pointer' }}>
          <option value="all">Todos los estados</option>
          {Object.entries(STATUS_LABELS).map(([v,l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      <div style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)', overflow:'hidden' }}>
        {loading ? <div style={{ padding:'60px', textAlign:'center', color:'var(--slate-400)' }}>Cargando...</div>
        : filtered.length === 0 ? <EmptyState icon="📅" title="Sin citas" description="Crea una nueva cita con el botón de arriba." action={<Button onClick={openCreate}>+ Nueva cita</Button>} />
        : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ background:'var(--slate-50)' }}>
                  {['Paciente','Odontólogo','Fecha & Hora','Tratamiento','Estado','Acciones'].map(h => (
                    <th key={h} style={{ padding:'10px 16px', textAlign:'left', fontSize:'0.78rem', fontWeight:'600', color:'var(--slate-500)', textTransform:'uppercase', letterSpacing:'0.05em', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(apt => (
                  <tr key={apt.id} style={{ borderTop:'1px solid var(--slate-100)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--slate-50)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                        <Avatar name={apt.patients?.profiles?.full_name} size={32} />
                        <div>
                          <div style={{ fontWeight:'500', fontSize:'0.9rem' }}>{apt.patients?.profiles?.full_name || '—'}</div>
                          <div style={{ fontSize:'0.775rem', color:'var(--slate-400)' }}>{apt.patients?.profiles?.phone || ''}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding:'12px 16px', fontSize:'0.875rem', color:'var(--slate-600)' }}>Dr. {apt.dentists?.profiles?.full_name || '—'}</td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ fontWeight:'500', fontSize:'0.875rem', color:'var(--slate-800)' }}>
                        {new Date(apt.scheduled_at).toLocaleDateString('es-NI',{day:'2-digit',month:'short',year:'numeric'})}
                      </div>
                      <div style={{ fontSize:'0.775rem', color:'var(--teal-600)', fontWeight:'600' }}>
                        {new Date(apt.scheduled_at).toLocaleTimeString('es-NI',{hour:'2-digit',minute:'2-digit'})}
                      </div>
                    </td>
                    <td style={{ padding:'12px 16px', fontSize:'0.875rem', color:'var(--slate-600)' }}>{apt.treatments_catalog?.name || apt.reason || '—'}</td>
                    <td style={{ padding:'12px 16px' }}><Badge variant={apt.status}>{STATUS_LABELS[apt.status]}</Badge></td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', gap:'6px' }}>
                        {apt.status === 'scheduled' && <Button size="sm" variant="outline" onClick={() => confirmAppt(apt.id)}>Confirmar</Button>}
                        {['scheduled','confirmed'].includes(apt.status) && <Button size="sm" variant="secondary" onClick={() => cancelAppt(apt.id)}>Cancelar</Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nueva Cita" size="md">
        <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          <Select label="Paciente *" value={form.patient_id} onChange={e => setForm(f=>({...f, patient_id:e.target.value}))}>
            <option value="">Seleccionar paciente</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.profiles?.full_name}</option>)}
          </Select>
          <Select label="Odontólogo *" value={form.dentist_id} onChange={e => setForm(f=>({...f, dentist_id:e.target.value}))}>
            <option value="">Seleccionar odontólogo</option>
            {dentists.map(d => <option key={d.id} value={d.id}>Dr. {d.profiles?.full_name} {d.specialty ? `- ${d.specialty}` : ''}</option>)}
          </Select>
          <Select label="Tratamiento" value={form.treatment_catalog_id} onChange={e => {
            const t = treatments.find(t => t.id === e.target.value)
            setForm(f => ({ ...f, treatment_catalog_id: e.target.value, duration_minutes: t?.duration_minutes?.toString() || '60' }))
          }}>
            <option value="">Sin tratamiento específico</option>
            {treatments.map(t => <option key={t.id} value={t.id}>{t.name} — C$ {parseFloat(t.price).toLocaleString()}</option>)}
          </Select>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
            <Input label="Fecha y hora *" type="datetime-local" value={form.scheduled_at} onChange={e => setForm(f=>({...f, scheduled_at:e.target.value}))} />
            <Input label="Duración (min)" type="number" min="15" step="15" value={form.duration_minutes} onChange={e => setForm(f=>({...f, duration_minutes:e.target.value}))} />
          </div>
          <Input label="Motivo de consulta" value={form.reason} onChange={e => setForm(f=>({...f, reason:e.target.value}))} placeholder="Ej: Dolor molar, revisión, limpieza..." />
          <Textarea label="Notas adicionales" rows={2} value={form.notes} onChange={e => setForm(f=>({...f, notes:e.target.value}))} />
        </div>
        <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'20px' }}>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button loading={saving} onClick={handleSave}>Agendar cita</Button>
        </div>
      </Modal>
    </div>
  )
}
