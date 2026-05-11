import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, Modal, Input, Select, Textarea, EmptyState, Avatar, Alert } from '../../components/ui'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'

export default function AdminPatients() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [form, setForm] = useState({
    full_name: '', cedula: '', phone: '', gender: '', date_of_birth: '', address: '',
    blood_type: '', allergies: '', medical_notes: '', emergency_contact: '', emergency_phone: ''
  })

  useEffect(() => { loadPatients() }, [])

  async function loadPatients() {
    setLoading(true)
    const { data } = await supabase
      .from('patients')
      .select(`id, cedula, date_of_birth, gender, address, blood_type, allergies, is_active, created_at, profiles(full_name, phone)`)
      .order('created_at', { ascending: false })
    setPatients(data || [])
    setLoading(false)
  }

  function openCreate() {
    setEditing(null)
    setForm({ full_name: '', cedula: '', phone: '', gender: '', date_of_birth: '', address: '', blood_type: '', allergies: '', medical_notes: '', emergency_contact: '', emergency_phone: '' })
    setShowModal(true)
  }

  function openEdit(p) {
    setEditing(p)
    setForm({
      full_name: p.profiles?.full_name || '',
      cedula: p.cedula || '',
      phone: p.profiles?.phone || '',
      gender: p.gender || '',
      date_of_birth: p.date_of_birth || '',
      address: p.address || '',
      blood_type: p.blood_type || '',
      allergies: p.allergies || '',
      medical_notes: p.medical_notes || '',
      emergency_contact: p.emergency_contact || '',
      emergency_phone: p.emergency_phone || ''
    })
    setShowModal(true)
  }

  async function handleSave() {
    setSaving(true)
    if (editing) {
      const { error } = await supabase
        .from('patients')
        .update({ cedula: form.cedula, gender: form.gender, date_of_birth: form.date_of_birth || null, address: form.address, blood_type: form.blood_type, allergies: form.allergies, medical_notes: form.medical_notes, emergency_contact: form.emergency_contact, emergency_phone: form.emergency_phone })
        .eq('id', editing.id)
      if (!error && editing.profile_id) {
        await supabase.from('profiles').update({ full_name: form.full_name, phone: form.phone }).eq('id', editing.profile_id)
      }
    }
    setSaving(false)
    setShowModal(false)
    setMsg({ type: 'success', text: editing ? 'Paciente actualizado correctamente.' : 'Paciente registrado.' })
    loadPatients()
    setTimeout(() => setMsg(null), 3000)
  }

  async function toggleActive(p) {
    await supabase.from('patients').update({ is_active: !p.is_active }).eq('id', p.id)
    loadPatients()
  }

  const filtered = patients.filter(p => {
    const name = p.profiles?.full_name?.toLowerCase() || ''
    const cedula = p.cedula?.toLowerCase() || ''
    const q = search.toLowerCase()
    return name.includes(q) || cedula.includes(q)
  })

  return (
    <div>
      <PageHeader
        title="Gestión de Pacientes"
        subtitle={`${patients.length} pacientes registrados`}
      />

      {msg && <div style={{ marginBottom: '16px' }}><Alert type={msg.type}>{msg.text}</Alert></div>}

      {/* Search */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre o cédula..."
            style={{ width: '100%', padding: '10px 14px 10px 38px', border: '1.5px solid var(--slate-300)', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', outline: 'none', background: 'white' }}
          />
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--slate-400)' }}>Cargando pacientes...</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon="👤" title="Sin pacientes" description="Los pacientes se registran desde recepción." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--slate-50)' }}>
                  {['Paciente','Cédula','Teléfono','Género','Tipo de sangre','Estado','Acciones'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.78rem', fontWeight: '600', color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} style={{ borderTop: '1px solid var(--slate-100)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--slate-50)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Avatar name={p.profiles?.full_name} size={34} />
                        <div>
                          <div style={{ fontWeight: '500', fontSize: '0.9rem' }}>{p.profiles?.full_name || 'Sin nombre'}</div>
                          {p.date_of_birth && <div style={{ fontSize: '0.775rem', color: 'var(--slate-400)' }}>
                            {new Date().getFullYear() - new Date(p.date_of_birth).getFullYear()} años
                          </div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '0.875rem', color: 'var(--slate-600)' }}>{p.cedula || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: '0.875rem', color: 'var(--slate-600)' }}>{p.profiles?.phone || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: '0.875rem', color: 'var(--slate-600)' }}>{p.gender === 'M' ? 'Masculino' : p.gender === 'F' ? 'Femenino' : p.gender || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: '0.875rem', color: 'var(--slate-600)' }}>{p.blood_type || '—'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <Badge variant={p.is_active ? 'active' : 'inactive'}>{p.is_active ? 'Activo' : 'Inactivo'}</Badge>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <Button size="sm" variant="outline" onClick={() => openEdit(p)}>Editar</Button>
                        <Button size="sm" variant={p.is_active ? 'secondary' : 'outline'} onClick={() => toggleActive(p)}>
                          {p.is_active ? 'Inactivar' : 'Activar'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Editar Paciente' : 'Nuevo Paciente'} size="lg">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Input label="Nombre completo" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
          <Input label="Cédula" value={form.cedula} onChange={e => setForm(f => ({ ...f, cedula: e.target.value }))} />
          <Input label="Teléfono" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          <Select label="Género" value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
            <option value="">Seleccionar</option>
            <option value="M">Masculino</option>
            <option value="F">Femenino</option>
            <option value="Otro">Otro</option>
          </Select>
          <Input label="Fecha de nacimiento" type="date" value={form.date_of_birth} onChange={e => setForm(f => ({ ...f, date_of_birth: e.target.value }))} />
          <Select label="Tipo de sangre" value={form.blood_type} onChange={e => setForm(f => ({ ...f, blood_type: e.target.value }))}>
            <option value="">Seleccionar</option>
            {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => <option key={t}>{t}</option>)}
          </Select>
          <div style={{ gridColumn: '1/-1' }}>
            <Input label="Dirección" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <Input label="Alergias conocidas" value={form.allergies} onChange={e => setForm(f => ({ ...f, allergies: e.target.value }))} />
          </div>
          <Input label="Contacto de emergencia" value={form.emergency_contact} onChange={e => setForm(f => ({ ...f, emergency_contact: e.target.value }))} />
          <Input label="Teléfono de emergencia" value={form.emergency_phone} onChange={e => setForm(f => ({ ...f, emergency_phone: e.target.value }))} />
          <div style={{ gridColumn: '1/-1' }}>
            <Textarea label="Notas médicas" rows={3} value={form.medical_notes} onChange={e => setForm(f => ({ ...f, medical_notes: e.target.value }))} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button loading={saving} onClick={handleSave}>Guardar cambios</Button>
        </div>
      </Modal>
    </div>
  )
}
