import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { EmptyState, Avatar } from '../../components/ui'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'
import { useNavigate } from 'react-router-dom'

export default function DentistPatients() {
  const { profile } = useAuth()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  useEffect(() => { if(profile?.id) loadPatients() }, [profile])

  async function loadPatients() {
    const { data: dentist } = await supabase.from('dentists').select('id').eq('profile_id', profile.id).single()
    if (!dentist) { setLoading(false); return }
    // Get unique patients from appointments
    const { data: appts } = await supabase.from('appointments').select(`
      patient_id,
      patients(id, cedula, date_of_birth, gender, blood_type, allergies, profiles(full_name, phone)),
      scheduled_at
    `).eq('dentist_id', dentist.id).order('scheduled_at', { ascending:false })

    if (!appts) { setLoading(false); return }
    // Deduplicate patients
    const seen = new Set()
    const uniquePatients = []
    for (const a of appts) {
      if (a.patients && !seen.has(a.patient_id)) {
        seen.add(a.patient_id)
        uniquePatients.push({ ...a.patients, lastVisit: a.scheduled_at })
      }
    }
    setPatients(uniquePatients)
    setLoading(false)
  }

  const filtered = patients.filter(p => {
    const q = search.toLowerCase()
    return (p.profiles?.full_name || '').toLowerCase().includes(q) || (p.cedula || '').includes(q)
  })

  return (
    <div>
      <PageHeader title="Mis Pacientes" subtitle={`${patients.length} pacientes atendidos`} />

      <div style={{ position:'relative', marginBottom:'20px' }}>
        <svg style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--slate-400)' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar paciente..."
          style={{ width:'100%', padding:'10px 14px 10px 38px', border:'1.5px solid var(--slate-300)', borderRadius:'var(--radius-md)', fontSize:'0.9375rem', outline:'none', background:'white' }} />
      </div>

      {loading ? <div style={{ padding:'40px', textAlign:'center', color:'var(--slate-400)' }}>Cargando...</div>
      : filtered.length === 0 ? <EmptyState icon="👤" title="Sin pacientes" description="Tus pacientes aparecerán aquí después de las citas." />
      : (
        <div style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)', overflow:'hidden' }}>
          {filtered.map((p, i) => (
            <div key={p.id} style={{ display:'flex', alignItems:'center', gap:16, padding:'14px 24px', borderTop: i>0 ? '1px solid var(--slate-100)' : 'none', transition:'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background='var(--slate-50)'}
              onMouseLeave={e => e.currentTarget.style.background='transparent'}
            >
              <Avatar name={p.profiles?.full_name} size={44} />
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:'600', fontSize:'0.9375rem', color:'var(--slate-800)' }}>{p.profiles?.full_name || 'Sin nombre'}</div>
                <div style={{ fontSize:'0.8rem', color:'var(--slate-500)', display:'flex', gap:12, marginTop:2 }}>
                  {p.cedula && <span>🪪 {p.cedula}</span>}
                  {p.profiles?.phone && <span>📞 {p.profiles.phone}</span>}
                  {p.blood_type && <span>🩸 {p.blood_type}</span>}
                  {p.date_of_birth && <span>🎂 {new Date().getFullYear() - new Date(p.date_of_birth).getFullYear()} años</span>}
                </div>
                {p.lastVisit && <div style={{ fontSize:'0.775rem', color:'var(--slate-400)', marginTop:2 }}>
                  Última visita: {new Date(p.lastVisit).toLocaleDateString('es-NI')}
                </div>}
              </div>
              {p.allergies && <div style={{ fontSize:'0.78rem', background:'#fef3c7', color:'#92400e', padding:'4px 10px', borderRadius:'var(--radius-full)', maxWidth:120, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>⚠️ {p.allergies}</div>}
              <Button size="sm" variant="outline" onClick={() => navigate(`/dentist/clinical-record/${p.id}`)}>Ver historial</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
