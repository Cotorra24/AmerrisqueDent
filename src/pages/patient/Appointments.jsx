import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { Badge, Modal, Select, Textarea, EmptyState, Alert } from '../../components/ui'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'
import { Input } from '../../components/ui'

const STATUS_LABELS = { scheduled:'Programada', confirmed:'Confirmada', in_progress:'En curso', completed:'Completada', cancelled:'Cancelada', no_show:'No asistió' }

export default function PatientAppointments() {
  const { profile } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [patient, setPatient] = useState(null)
  const [dentists, setDentists] = useState([])
  const [treatments, setTreatments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [tab, setTab] = useState('upcoming')
  const [form, setForm] = useState({ dentist_id:'', treatment_catalog_id:'', scheduled_at:'', reason:'' })

  useEffect(() => { if(profile?.id) init() }, [profile])

  async function init() {
    const [{ data: pat }, { data: dents }, { data: treats }] = await Promise.all([
      supabase.from('patients').select('id').eq('profile_id', profile.id).single(),
      supabase.from('dentists').select('id, specialty, profiles(full_name)').eq('is_active', true),
      supabase.from('treatments_catalog').select('id, name, price').eq('is_active', true)
    ])
    setPatient(pat)
    setDentists(dents || [])
    setTreatments(treats || [])
    if (pat) loadAppts(pat.id)
  }

  async function loadAppts(pid) {
    setLoading(true)
    const { data } = await supabase.from('appointments').select(`id, scheduled_at, status, reason,
      dentists(profiles(full_name), specialty),
      treatments_catalog(name)
    `).eq('patient_id', pid).order('scheduled_at', { ascending:false })
    setAppointments(data || [])
    setLoading(false)
  }

  async function handleBook() {
    if (!form.dentist_id || !form.scheduled_at) { setMsg({ type:'error', text:'Selecciona odontólogo y fecha.' }); return }
    setSaving(true)
    const { error } = await supabase.from('appointments').insert({
      patient_id: patient.id,
      dentist_id: form.dentist_id,
      treatment_catalog_id: form.treatment_catalog_id || null,
      scheduled_at: new Date(form.scheduled_at).toISOString(),
      reason: form.reason,
      status: 'scheduled'
    })
    setSaving(false)
    if (error) { setMsg({ type:'error', text:'Error al agendar: ' + error.message }); return }
    setShowModal(false)
    setMsg({ type:'success', text:'Cita agendada. La clínica confirmará tu cita pronto.' })
    loadAppts(patient.id)
    setTimeout(() => setMsg(null), 4000)
  }

  const now = new Date()
  const filtered = appointments.filter(a => {
    const d = new Date(a.scheduled_at)
    return tab === 'upcoming' ? (d >= now && !['cancelled','completed'].includes(a.status)) : (d < now || ['cancelled','completed'].includes(a.status))
  })

  return (
    <div>
      <PageHeader title="Mis Citas" subtitle="Gestiona y agenda tus citas dentales"
        actions={<Button onClick={() => setShowModal(true)}>+ Agendar cita</Button>}
      />

      {msg && <div style={{ marginBottom:16 }}><Alert type={msg.type}>{msg.text}</Alert></div>}

      <div style={{ display:'flex', gap:6, marginBottom:16 }}>
        {[['upcoming','Próximas'],['past','Historial']].map(([v,l]) => (
          <button key={v} onClick={() => setTab(v)} style={{
            padding:'7px 20px', borderRadius:'var(--radius-full)', border:'1px solid var(--slate-200)', cursor:'pointer', fontFamily:'var(--font-body)',
            background: tab===v ? 'var(--teal-600)' : 'white', color: tab===v ? 'white' : 'var(--slate-600)', fontSize:'0.875rem', fontWeight:'500'
          }}>{l}</button>
        ))}
      </div>

      {loading ? <div style={{ padding:'40px', textAlign:'center', color:'var(--slate-400)' }}>Cargando...</div>
      : filtered.length === 0
        ? <EmptyState icon={tab==='upcoming'?'📅':'📋'} title={tab==='upcoming'?'Sin citas próximas':'Sin historial'} description={tab==='upcoming'?'Agenda una cita con tu odontólogo.':'Tus citas pasadas aparecerán aquí.'} action={tab==='upcoming'?<Button onClick={() => setShowModal(true)}>Agendar cita</Button>:null} />
        : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {filtered.map(apt => (
              <div key={apt.id} style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', padding:'18px 20px', boxShadow:'var(--shadow-sm)', display:'flex', alignItems:'center', gap:16 }}>
                <div style={{ width:56, height:56, background:'var(--teal-50)', borderRadius:'var(--radius-md)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <div style={{ fontSize:'1.2rem', fontWeight:'800', color:'var(--teal-700)', lineHeight:1 }}>{new Date(apt.scheduled_at).getDate()}</div>
                  <div style={{ fontSize:'0.65rem', color:'var(--teal-500)', fontWeight:'700' }}>{new Date(apt.scheduled_at).toLocaleDateString('es-NI',{month:'short'}).toUpperCase()}</div>
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:'600', fontSize:'0.95rem', color:'var(--slate-800)' }}>{apt.treatments_catalog?.name || apt.reason || 'Consulta dental'}</div>
                  <div style={{ fontSize:'0.82rem', color:'var(--slate-500)', marginTop:3 }}>
                    Dr. {apt.dentists?.profiles?.full_name || '—'} {apt.dentists?.specialty ? `· ${apt.dentists.specialty}` : ''}
                  </div>
                  <div style={{ fontSize:'0.82rem', color:'var(--teal-600)', fontWeight:'600', marginTop:2 }}>
                    🕐 {new Date(apt.scheduled_at).toLocaleTimeString('es-NI',{hour:'2-digit',minute:'2-digit'})} · {new Date(apt.scheduled_at).toLocaleDateString('es-NI',{weekday:'long'})}
                  </div>
                </div>
                <Badge variant={apt.status}>{STATUS_LABELS[apt.status]}</Badge>
              </div>
            ))}
          </div>
        )
      }

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Agendar Cita">
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <Select label="Odontólogo *" value={form.dentist_id} onChange={e => setForm(f=>({...f, dentist_id:e.target.value}))}>
            <option value="">Seleccionar especialista</option>
            {dentists.map(d => <option key={d.id} value={d.id}>Dr. {d.profiles?.full_name} {d.specialty ? `— ${d.specialty}` : ''}</option>)}
          </Select>
          <Select label="Tipo de tratamiento" value={form.treatment_catalog_id} onChange={e => setForm(f=>({...f, treatment_catalog_id:e.target.value}))}>
            <option value="">Sin especificar</option>
            {treatments.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <Input label="Fecha y hora preferida *" type="datetime-local" value={form.scheduled_at}
            min={new Date().toISOString().slice(0,16)}
            onChange={e => setForm(f=>({...f, scheduled_at:e.target.value}))} />
          <Textarea label="Motivo de consulta" rows={2} value={form.reason} onChange={e => setForm(f=>({...f, reason:e.target.value}))} placeholder="Describe brevemente tu motivo de consulta..." />
        </div>
        <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:20 }}>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button loading={saving} onClick={handleBook}>Solicitar cita</Button>
        </div>
      </Modal>
    </div>
  )
}
