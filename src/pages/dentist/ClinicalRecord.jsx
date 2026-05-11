import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { Modal, Input, Select, Textarea, EmptyState, Avatar, Alert, Badge } from '../../components/ui'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'

export default function DentistClinicalRecord() {
  const { patientId } = useParams()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [patient, setPatient] = useState(null)
  const [records, setRecords] = useState([])
  const [treatments, setTreatments] = useState([])
  const [dentistId, setDentistId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [editingRecord, setEditingRecord] = useState(null)
  const [form, setForm] = useState({ diagnosis:'', treatment_given:'', treatment_catalog_id:'', cost:'', notes:'', next_visit_notes:'' })

  useEffect(() => {
    if (profile?.id) init()
  }, [profile, patientId])

  async function init() {
    const [{ data: dentist }, { data: pat }, { data: treats }] = await Promise.all([
      supabase.from('dentists').select('id').eq('profile_id', profile.id).single(),
      supabase.from('patients').select('id, cedula, date_of_birth, gender, blood_type, allergies, medical_notes, profiles(full_name, phone)').eq('id', patientId).single(),
      supabase.from('treatments_catalog').select('id, name, price').eq('is_active', true)
    ])
    if (dentist) setDentistId(dentist.id)
    setPatient(pat)
    setTreatments(treats || [])
    loadRecords()
  }

  async function loadRecords() {
    const { data } = await supabase.from('clinical_records')
      .select(`id, diagnosis, treatment_given, cost, notes, next_visit_notes, record_date, created_at,
        treatments_catalog(name), dentists(profiles(full_name))`)
      .eq('patient_id', patientId).order('record_date', { ascending:false })
    setRecords(data || [])
    setLoading(false)
  }

  function openCreate() {
    setEditingRecord(null)
    setForm({ diagnosis:'', treatment_given:'', treatment_catalog_id:'', cost:'', notes:'', next_visit_notes:'' })
    setShowModal(true)
  }

  function openEdit(r) {
    setEditingRecord(r)
    setForm({ diagnosis:r.diagnosis||'', treatment_given:r.treatment_given||'', treatment_catalog_id:r.treatment_catalog_id||'', cost:r.cost?.toString()||'', notes:r.notes||'', next_visit_notes:r.next_visit_notes||'' })
    setShowModal(true)
  }

  async function handleSave() {
    if (!form.diagnosis) { setMsg({ type:'error', text:'El diagnóstico es requerido.' }); return }
    setSaving(true)
    const payload = {
      patient_id: patientId,
      dentist_id: dentistId,
      diagnosis: form.diagnosis,
      treatment_given: form.treatment_given,
      treatment_catalog_id: form.treatment_catalog_id || null,
      cost: parseFloat(form.cost) || 0,
      notes: form.notes,
      next_visit_notes: form.next_visit_notes,
      record_date: new Date().toISOString().split('T')[0]
    }
    if (editingRecord) await supabase.from('clinical_records').update(payload).eq('id', editingRecord.id)
    else await supabase.from('clinical_records').insert(payload)
    setSaving(false)
    setShowModal(false)
    setMsg({ type:'success', text: editingRecord ? 'Registro actualizado.' : 'Historial clínico registrado.' })
    loadRecords()
    setTimeout(() => setMsg(null), 3000)
  }

  if (loading) return <div style={{ padding:'40px', color:'var(--slate-400)', textAlign:'center' }}>Cargando historial...</div>
  if (!patient) return <div style={{ padding:'40px', color:'var(--slate-400)', textAlign:'center' }}>Paciente no encontrado.</div>

  return (
    <div>
      <PageHeader
        title="Historial Clínico"
        subtitle={patient.profiles?.full_name}
        actions={<>
          <Button variant="secondary" onClick={() => navigate(-1)}>← Volver</Button>
          <Button onClick={openCreate}>+ Nuevo registro</Button>
        </>}
      />

      {msg && <div style={{ marginBottom:'16px' }}><Alert type={msg.type}>{msg.text}</Alert></div>}

      {/* Patient info card */}
      <div style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', padding:'20px', marginBottom:'24px', boxShadow:'var(--shadow-sm)', display:'grid', gridTemplateColumns:'auto 1fr', gap:20, alignItems:'center' }}>
        <Avatar name={patient.profiles?.full_name} size={64} />
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(150px, 1fr))', gap:'12px' }}>
          {[
            ['Nombre', patient.profiles?.full_name || '—'],
            ['Teléfono', patient.profiles?.phone || '—'],
            ['Cédula', patient.cedula || '—'],
            ['Género', { M:'Masculino', F:'Femenino' }[patient.gender] || patient.gender || '—'],
            ['Tipo de sangre', patient.blood_type || '—'],
            ['Edad', patient.date_of_birth ? `${new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear()} años` : '—'],
          ].map(([label, value]) => (
            <div key={label}>
              <div style={{ fontSize:'0.72rem', fontWeight:'600', color:'var(--slate-400)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{label}</div>
              <div style={{ fontSize:'0.9rem', color:'var(--slate-800)', marginTop:'2px' }}>{value}</div>
            </div>
          ))}
          {patient.allergies && (
            <div style={{ gridColumn:'1/-1' }}>
              <div style={{ fontSize:'0.72rem', fontWeight:'600', color:'#92400e', textTransform:'uppercase', letterSpacing:'0.05em' }}>⚠️ Alergias</div>
              <div style={{ fontSize:'0.9rem', color:'#92400e', marginTop:'2px', background:'#fef3c7', padding:'6px 10px', borderRadius:'var(--radius-sm)', display:'inline-block' }}>{patient.allergies}</div>
            </div>
          )}
          {patient.medical_notes && (
            <div style={{ gridColumn:'1/-1' }}>
              <div style={{ fontSize:'0.72rem', fontWeight:'600', color:'var(--slate-400)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Notas médicas</div>
              <div style={{ fontSize:'0.875rem', color:'var(--slate-600)', marginTop:'2px' }}>{patient.medical_notes}</div>
            </div>
          )}
        </div>
      </div>

      {/* Clinical records */}
      <h3 style={{ fontFamily:'var(--font-display)', color:'var(--teal-800)', marginBottom:'14px' }}>Registros clínicos ({records.length})</h3>

      {records.length === 0
        ? <EmptyState icon="📋" title="Sin registros clínicos" description="Agrega el primer registro para este paciente." action={<Button onClick={openCreate}>+ Nuevo registro</Button>} />
        : records.map(r => (
          <div key={r.id} style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', padding:'20px', marginBottom:'12px', boxShadow:'var(--shadow-sm)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'12px' }}>
              <div>
                <div style={{ fontWeight:'700', color:'var(--teal-800)', fontSize:'0.95rem', fontFamily:'var(--font-display)' }}>
                  {new Date(r.record_date).toLocaleDateString('es-NI',{day:'2-digit', month:'long', year:'numeric'})}
                </div>
                <div style={{ fontSize:'0.8rem', color:'var(--slate-400)', marginTop:'2px' }}>Dr. {r.dentists?.profiles?.full_name || '—'}</div>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                {r.cost > 0 && <div style={{ fontWeight:'700', color:'var(--teal-700)', fontSize:'1rem' }}>C$ {parseFloat(r.cost).toLocaleString()}</div>}
                <Button size="sm" variant="outline" onClick={() => openEdit(r)}>Editar</Button>
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div>
                <div style={{ fontSize:'0.75rem', fontWeight:'600', color:'var(--slate-400)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>Diagnóstico</div>
                <div style={{ fontSize:'0.9rem', color:'var(--slate-700)' }}>{r.diagnosis || '—'}</div>
              </div>
              <div>
                <div style={{ fontSize:'0.75rem', fontWeight:'600', color:'var(--slate-400)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>Tratamiento realizado</div>
                <div style={{ fontSize:'0.9rem', color:'var(--slate-700)' }}>{r.treatment_given || r.treatments_catalog?.name || '—'}</div>
              </div>
              {r.notes && <div style={{ gridColumn:'1/-1' }}>
                <div style={{ fontSize:'0.75rem', fontWeight:'600', color:'var(--slate-400)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>Notas</div>
                <div style={{ fontSize:'0.875rem', color:'var(--slate-600)' }}>{r.notes}</div>
              </div>}
              {r.next_visit_notes && <div style={{ gridColumn:'1/-1', background:'var(--teal-50)', padding:'10px 14px', borderRadius:'var(--radius-md)', borderLeft:'3px solid var(--teal-400)' }}>
                <div style={{ fontSize:'0.75rem', fontWeight:'600', color:'var(--teal-700)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:2 }}>📅 Próxima visita</div>
                <div style={{ fontSize:'0.875rem', color:'var(--teal-800)' }}>{r.next_visit_notes}</div>
              </div>}
            </div>
          </div>
        ))
      }

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingRecord ? 'Editar registro clínico' : 'Nuevo registro clínico'} size="lg">
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <Textarea label="Diagnóstico *" rows={3} value={form.diagnosis} onChange={e => setForm(f=>({...f, diagnosis:e.target.value}))} placeholder="Describe el diagnóstico del paciente..." />
          <Textarea label="Tratamiento realizado" rows={2} value={form.treatment_given} onChange={e => setForm(f=>({...f, treatment_given:e.target.value}))} placeholder="Describe el tratamiento aplicado..." />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <Select label="Tratamiento del catálogo" value={form.treatment_catalog_id} onChange={e => {
              const t = treatments.find(t => t.id === e.target.value)
              setForm(f => ({ ...f, treatment_catalog_id: e.target.value, cost: t?.price?.toString() || f.cost }))
            }}>
              <option value="">Sin especificar</option>
              {treatments.map(t => <option key={t.id} value={t.id}>{t.name} — C$ {parseFloat(t.price).toLocaleString()}</option>)}
            </Select>
            <Input label="Costo (C$)" type="number" min="0" value={form.cost} onChange={e => setForm(f=>({...f, cost:e.target.value}))} />
          </div>
          <Textarea label="Notas adicionales" rows={2} value={form.notes} onChange={e => setForm(f=>({...f, notes:e.target.value}))} />
          <Textarea label="Indicaciones para próxima visita" rows={2} value={form.next_visit_notes} onChange={e => setForm(f=>({...f, next_visit_notes:e.target.value}))} placeholder="Instrucciones, seguimiento, próxima cita..." />
        </div>
        <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:20 }}>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button loading={saving} onClick={handleSave}>Guardar registro</Button>
        </div>
      </Modal>
    </div>
  )
}
