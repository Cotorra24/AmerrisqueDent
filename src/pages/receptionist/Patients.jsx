import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, Modal, Input, Select, Textarea, EmptyState, Avatar, Alert } from '../../components/ui'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'

export default function ReceptionistPatients() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [form, setForm] = useState({ full_name:'', cedula:'', phone:'', gender:'', date_of_birth:'', address:'', blood_type:'', allergies:'', emergency_contact:'', emergency_phone:'' })

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    const { data } = await supabase.from('patients')
      .select('id, cedula, date_of_birth, gender, is_active, created_at, profiles(full_name, phone)')
      .eq('is_active', true).order('created_at', { ascending:false })
    setPatients(data || [])
    setLoading(false)
  }

  async function handleSave() {
    if (!form.full_name || !form.cedula) { setMsg({ type:'error', text:'Nombre y cédula son requeridos.' }); return }
    setSaving(true)
    // In real app: create auth user + profile + patient record
    // For now, insert patient with the current user creating it
    const { error } = await supabase.from('patients').insert({
      cedula: form.cedula,
      gender: form.gender || null,
      date_of_birth: form.date_of_birth || null,
      address: form.address,
      blood_type: form.blood_type || null,
      allergies: form.allergies,
      emergency_contact: form.emergency_contact,
      emergency_phone: form.emergency_phone,
      is_active: true
    })
    setSaving(false)
    if (error) { setMsg({ type:'error', text:'Error: ' + error.message }); return }
    setShowModal(false)
    setMsg({ type:'success', text:'Paciente registrado. Nota: para acceso al sistema, crea el usuario en Supabase Auth con rol "patient".' })
    load()
    setTimeout(() => setMsg(null), 6000)
  }

  const filtered = patients.filter(p => {
    const q = search.toLowerCase()
    return (p.profiles?.full_name || '').toLowerCase().includes(q) || (p.cedula || '').toLowerCase().includes(q) || (p.profiles?.phone || '').includes(q)
  })

  return (
    <div>
      <PageHeader title="Registro de Pacientes" subtitle={`${patients.length} pacientes activos`}
        actions={<Button onClick={() => { setForm({ full_name:'', cedula:'', phone:'', gender:'', date_of_birth:'', address:'', blood_type:'', allergies:'', emergency_contact:'', emergency_phone:'' }); setShowModal(true) }}>+ Registrar paciente</Button>}
      />

      {msg && <div style={{ marginBottom:'16px' }}><Alert type={msg.type}>{msg.text}</Alert></div>}

      <div style={{ position:'relative', marginBottom:'20px' }}>
        <svg style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--slate-400)' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre, cédula o teléfono..."
          style={{ width:'100%', padding:'10px 14px 10px 38px', border:'1.5px solid var(--slate-300)', borderRadius:'var(--radius-md)', fontSize:'0.9375rem', outline:'none', background:'white' }} />
      </div>

      {loading ? <div style={{ padding:'40px', color:'var(--slate-400)', textAlign:'center' }}>Cargando...</div>
      : filtered.length === 0 ? <EmptyState icon="👤" title="Sin pacientes" description="Registra el primer paciente." action={<Button onClick={() => setShowModal(true)}>Registrar paciente</Button>} />
      : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'14px' }}>
          {filtered.map(p => (
            <div key={p.id} style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', padding:'18px', boxShadow:'var(--shadow-sm)', transition:'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow='var(--shadow-md)'; e.currentTarget.style.transform='translateY(-2px)' }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow='var(--shadow-sm)'; e.currentTarget.style.transform='translateY(0)' }}
            >
              <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'12px' }}>
                <Avatar name={p.profiles?.full_name} size={44} />
                <div>
                  <div style={{ fontWeight:'600', fontSize:'0.9375rem', color:'var(--slate-800)' }}>{p.profiles?.full_name || 'Sin nombre'}</div>
                  <div style={{ fontSize:'0.8rem', color:'var(--slate-500)' }}>
                    {p.gender === 'M' ? 'Masculino' : p.gender === 'F' ? 'Femenino' : ''}{p.date_of_birth ? ` · ${new Date().getFullYear() - new Date(p.date_of_birth).getFullYear()} años` : ''}
                  </div>
                </div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'4px', fontSize:'0.8rem', color:'var(--slate-500)' }}>
                {p.cedula && <div>🪪 {p.cedula}</div>}
                {p.profiles?.phone && <div>📞 {p.profiles.phone}</div>}
                <div>📅 Registrado: {new Date(p.created_at).toLocaleDateString('es-NI')}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Registrar Nuevo Paciente" size="lg">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
          <Input label="Nombre completo *" value={form.full_name} onChange={e => setForm(f=>({...f, full_name:e.target.value}))} />
          <Input label="Cédula *" value={form.cedula} onChange={e => setForm(f=>({...f, cedula:e.target.value}))} />
          <Input label="Teléfono" value={form.phone} onChange={e => setForm(f=>({...f, phone:e.target.value}))} />
          <Select label="Género" value={form.gender} onChange={e => setForm(f=>({...f, gender:e.target.value}))}>
            <option value="">Seleccionar</option>
            <option value="M">Masculino</option>
            <option value="F">Femenino</option>
            <option value="Otro">Otro</option>
          </Select>
          <Input label="Fecha de nacimiento" type="date" value={form.date_of_birth} onChange={e => setForm(f=>({...f, date_of_birth:e.target.value}))} />
          <Select label="Tipo de sangre" value={form.blood_type} onChange={e => setForm(f=>({...f, blood_type:e.target.value}))}>
            <option value="">Seleccionar</option>
            {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => <option key={t}>{t}</option>)}
          </Select>
          <div style={{ gridColumn:'1/-1' }}><Input label="Dirección" value={form.address} onChange={e => setForm(f=>({...f, address:e.target.value}))} /></div>
          <div style={{ gridColumn:'1/-1' }}><Input label="Alergias conocidas" value={form.allergies} onChange={e => setForm(f=>({...f, allergies:e.target.value}))} /></div>
          <Input label="Contacto de emergencia" value={form.emergency_contact} onChange={e => setForm(f=>({...f, emergency_contact:e.target.value}))} />
          <Input label="Teléfono de emergencia" value={form.emergency_phone} onChange={e => setForm(f=>({...f, emergency_phone:e.target.value}))} />
        </div>
        <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'20px' }}>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button loading={saving} onClick={handleSave}>Registrar paciente</Button>
        </div>
      </Modal>
    </div>
  )
}
