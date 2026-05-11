import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, Modal, Input, Select, Textarea, EmptyState, Avatar, Alert } from '../../components/ui'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'

export default function AdminDentists() {
  const [dentists, setDentists] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [form, setForm] = useState({ full_name: '', phone: '', specialty: '', license_number: '', bio: '' })

  useEffect(() => { loadDentists() }, [])

  async function loadDentists() {
    setLoading(true)
    const { data } = await supabase
      .from('dentists')
      .select(`id, specialty, license_number, bio, is_active, profiles(full_name, phone)`)
      .order('is_active', { ascending: false })
    setDentists(data || [])
    setLoading(false)
  }

  function openEdit(d) {
    setEditing(d)
    setForm({ full_name: d.profiles?.full_name || '', phone: d.profiles?.phone || '', specialty: d.specialty || '', license_number: d.license_number || '', bio: d.bio || '' })
    setShowModal(true)
  }

  async function handleSave() {
    setSaving(true)
    if (editing) {
      await supabase.from('dentists').update({ specialty: form.specialty, license_number: form.license_number, bio: form.bio }).eq('id', editing.id)
      if (editing.profile_id) await supabase.from('profiles').update({ full_name: form.full_name, phone: form.phone }).eq('id', editing.profile_id)
    }
    setSaving(false)
    setShowModal(false)
    setMsg({ type: 'success', text: 'Odontólogo actualizado.' })
    loadDentists()
    setTimeout(() => setMsg(null), 3000)
  }

  async function toggleActive(d) {
    await supabase.from('dentists').update({ is_active: !d.is_active }).eq('id', d.id)
    loadDentists()
  }

  return (
    <div>
      <PageHeader title="Gestión de Odontólogos" subtitle={`${dentists.length} odontólogos registrados`} />
      {msg && <div style={{ marginBottom: '16px' }}><Alert type={msg.type}>{msg.text}</Alert></div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {loading && <div style={{ padding: '40px', color: 'var(--slate-400)' }}>Cargando...</div>}
        {!loading && dentists.length === 0 && (
          <EmptyState icon="🦷" title="Sin odontólogos" description="Crea usuarios con rol 'dentist' en Supabase Auth" />
        )}
        {dentists.map(d => (
          <div key={d.id} style={{
            background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)',
            boxShadow: 'var(--shadow-sm)', padding: '20px', transition: 'box-shadow 0.2s, transform 0.2s'
          }}
          onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
          onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.transform = 'translateY(0)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Avatar name={d.profiles?.full_name} size={48} color="purple" />
                <div>
                  <div style={{ fontWeight: '600', fontSize: '0.95rem', color: 'var(--slate-800)' }}>{d.profiles?.full_name || 'Sin nombre'}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--teal-600)', marginTop: '2px' }}>{d.specialty || 'General'}</div>
                </div>
              </div>
              <Badge variant={d.is_active ? 'active' : 'inactive'}>{d.is_active ? 'Activo' : 'Inactivo'}</Badge>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '16px' }}>
              {d.license_number && <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>🪪 Lic: {d.license_number}</div>}
              {d.profiles?.phone && <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>📞 {d.profiles.phone}</div>}
              {d.bio && <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)', marginTop: '4px' }}>{d.bio}</div>}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button size="sm" variant="outline" onClick={() => openEdit(d)} style={{ flex: 1 }}>Editar</Button>
              <Button size="sm" variant="secondary" onClick={() => toggleActive(d)} style={{ flex: 1 }}>
                {d.is_active ? 'Inactivar' : 'Activar'}
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Editar Odontólogo">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input label="Nombre completo" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
          <Input label="Teléfono" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          <Input label="Especialidad" value={form.specialty} onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))} placeholder="Ej: Ortodoncista, Endodoncista..." />
          <Input label="Número de licencia" value={form.license_number} onChange={e => setForm(f => ({ ...f, license_number: e.target.value }))} />
          <Textarea label="Biografía / Descripción" value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} rows={3} />
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button loading={saving} onClick={handleSave}>Guardar</Button>
        </div>
      </Modal>
    </div>
  )
}
