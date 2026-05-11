import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, Modal, Input, Select, Textarea, EmptyState, Alert } from '../../components/ui'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'

export default function AdminTreatments() {
  const [treatments, setTreatments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', price: '', duration_minutes: '60', category: '' })

  const CATEGORIES = ['General', 'Preventivo', 'Cirugía', 'Restaurativo', 'Endodoncia', 'Prostodoncia', 'Ortodoncia', 'Estética', 'Implantología', 'Otro']

  useEffect(() => { loadTreatments() }, [])

  async function loadTreatments() {
    setLoading(true)
    const { data } = await supabase.from('treatments_catalog').select('*').order('category').order('name')
    setTreatments(data || [])
    setLoading(false)
  }

  function openCreate() {
    setEditing(null)
    setForm({ name: '', description: '', price: '', duration_minutes: '60', category: '' })
    setShowModal(true)
  }

  function openEdit(t) {
    setEditing(t)
    setForm({ name: t.name, description: t.description || '', price: t.price.toString(), duration_minutes: t.duration_minutes?.toString() || '60', category: t.category || '' })
    setShowModal(true)
  }

  async function handleSave() {
    if (!form.name || !form.price) return
    setSaving(true)
    const payload = { name: form.name, description: form.description, price: parseFloat(form.price), duration_minutes: parseInt(form.duration_minutes), category: form.category }
    if (editing) await supabase.from('treatments_catalog').update(payload).eq('id', editing.id)
    else await supabase.from('treatments_catalog').insert(payload)
    setSaving(false)
    setShowModal(false)
    setMsg({ type: 'success', text: editing ? 'Tratamiento actualizado.' : 'Tratamiento agregado al catálogo.' })
    loadTreatments()
    setTimeout(() => setMsg(null), 3000)
  }

  async function toggleActive(t) {
    await supabase.from('treatments_catalog').update({ is_active: !t.is_active }).eq('id', t.id)
    loadTreatments()
  }

  async function deleteTreatment(id) {
    if (!confirm('¿Eliminar este tratamiento?')) return
    await supabase.from('treatments_catalog').delete().eq('id', id)
    loadTreatments()
  }

  const byCategory = treatments.reduce((acc, t) => {
    const cat = t.category || 'Otro'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(t)
    return acc
  }, {})

  return (
    <div>
      <PageHeader
        title="Catálogo de Tratamientos"
        subtitle={`${treatments.length} tratamientos en catálogo`}
        actions={<Button onClick={openCreate}>+ Nuevo tratamiento</Button>}
      />

      {msg && <div style={{ marginBottom: '16px' }}><Alert type={msg.type}>{msg.text}</Alert></div>}

      {loading ? (
        <div style={{ padding: '40px', color: 'var(--slate-400)' }}>Cargando...</div>
      ) : treatments.length === 0 ? (
        <EmptyState icon="💊" title="Sin tratamientos" description="Agrega tratamientos al catálogo para empezar." action={<Button onClick={openCreate}>Agregar primero</Button>} />
      ) : (
        Object.entries(byCategory).map(([cat, items]) => (
          <div key={cat} style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--teal-600)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '10px' }}>
              {cat}
            </div>
            <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--slate-200)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
              {items.map((t, i) => (
                <div key={t.id} style={{
                  display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 20px',
                  borderTop: i > 0 ? '1px solid var(--slate-100)' : 'none',
                  transition: 'background 0.15s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--slate-50)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: '500', fontSize: '0.9375rem', color: 'var(--slate-800)' }}>{t.name}</span>
                      <Badge variant={t.is_active ? 'active' : 'inactive'}>{t.is_active ? 'Activo' : 'Inactivo'}</Badge>
                    </div>
                    {t.description && <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)', marginTop: '2px' }}>{t.description}</div>}
                  </div>
                  <div style={{ textAlign: 'right', minWidth: '100px' }}>
                    <div style={{ fontWeight: '600', color: 'var(--teal-700)', fontSize: '0.95rem' }}>C$ {parseFloat(t.price).toLocaleString()}</div>
                    <div style={{ fontSize: '0.775rem', color: 'var(--slate-400)' }}>{t.duration_minutes} min</div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <Button size="sm" variant="outline" onClick={() => openEdit(t)}>Editar</Button>
                    <Button size="sm" variant="secondary" onClick={() => toggleActive(t)}>{t.is_active ? 'Inactivar' : 'Activar'}</Button>
                    <Button size="sm" variant="danger" onClick={() => deleteTreatment(t.id)}>×</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Editar tratamiento' : 'Nuevo tratamiento'}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input label="Nombre del tratamiento *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <Textarea label="Descripción" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input label="Precio (C$) *" type="number" min="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
            <Input label="Duración (minutos)" type="number" min="15" step="15" value={form.duration_minutes} onChange={e => setForm(f => ({ ...f, duration_minutes: e.target.value }))} />
          </div>
          <Select label="Categoría" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
            <option value="">Sin categoría</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </Select>
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button loading={saving} onClick={handleSave}>Guardar</Button>
        </div>
      </Modal>
    </div>
  )
}
