import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { StatCard, Badge, EmptyState, Avatar } from '../../components/ui'
import PageHeader from '../../components/ui/PageHeader'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/ui/Button'

const STATUS_LABELS = { scheduled:'Programada', confirmed:'Confirmada', in_progress:'En curso', completed:'Completada', cancelled:'Cancelada', no_show:'No asistió' }

export default function DentistDashboard() {
  const { profile } = useAuth()
  const [todayAppts, setTodayAppts] = useState([])
  const [stats, setStats] = useState({ today:0, week:0, patients:0 })
  const [loading, setLoading] = useState(true)
  const [dentistId, setDentistId] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (profile?.id) loadDentist()
  }, [profile])

  async function loadDentist() {
    const { data: dentist } = await supabase.from('dentists').select('id').eq('profile_id', profile.id).single()
    if (dentist) { setDentistId(dentist.id); loadData(dentist.id) }
  }

  async function loadData(dId) {
    const todayStart = new Date(); todayStart.setHours(0,0,0,0)
    const todayEnd = new Date(); todayEnd.setHours(23,59,59,999)
    const weekEnd = new Date(); weekEnd.setDate(weekEnd.getDate() + 7)

    const [todayRes, weekRes] = await Promise.all([
      supabase.from('appointments').select(`id, scheduled_at, status, reason,
        patients(id, profiles(full_name, phone)),
        treatments_catalog(name)
      `).eq('dentist_id', dId).gte('scheduled_at', todayStart.toISOString()).lte('scheduled_at', todayEnd.toISOString()).order('scheduled_at'),
      supabase.from('appointments').select('id', { count:'exact', head:true }).eq('dentist_id', dId).gte('scheduled_at', todayStart.toISOString()).lte('scheduled_at', weekEnd.toISOString())
    ])

    setTodayAppts(todayRes.data || [])
    setStats({ today: todayRes.data?.length || 0, week: weekRes.count || 0 })
    setLoading(false)
  }

  async function startAppt(id) {
    await supabase.from('appointments').update({ status:'in_progress' }).eq('id', id)
    if (dentistId) loadData(dentistId)
  }
  async function completeAppt(id) {
    await supabase.from('appointments').update({ status:'completed' }).eq('id', id)
    if (dentistId) loadData(dentistId)
  }

  return (
    <div>
      <PageHeader title={`Hola, Dr. ${profile?.full_name?.split(' ')[0] || ''}`}
        subtitle={new Date().toLocaleDateString('es-NI',{weekday:'long', year:'numeric', month:'long', day:'numeric'})}
        actions={<Button onClick={() => navigate('/dentist/calendar')}>Ver agenda completa</Button>}
      />

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:'16px', marginBottom:'28px' }}>
        <StatCard label="Citas hoy" value={stats.today} color="teal"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>} />
        <StatCard label="Citas esta semana" value={stats.week} color="blue"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/></svg>} />
      </div>

      <div style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)', overflow:'hidden' }}>
        <div style={{ padding:'20px 24px', borderBottom:'1px solid var(--slate-100)' }}>
          <h3 style={{ fontFamily:'var(--font-display)', color:'var(--teal-800)' }}>Mis citas de hoy</h3>
        </div>
        {loading ? <div style={{ padding:'40px', textAlign:'center', color:'var(--slate-400)' }}>Cargando...</div>
        : todayAppts.length === 0
          ? <EmptyState icon="🎉" title="Sin citas hoy" description="No tienes citas programadas para hoy." />
          : todayAppts.map((apt, i) => (
            <div key={apt.id} style={{ display:'flex', alignItems:'center', gap:'16px', padding:'16px 24px', borderTop: i>0 ? '1px solid var(--slate-100)' : 'none' }}
              onMouseEnter={e => e.currentTarget.style.background='var(--slate-50)'}
              onMouseLeave={e => e.currentTarget.style.background='transparent'}
            >
              <div style={{ width:'56px', textAlign:'center', flexShrink:0 }}>
                <div style={{ fontWeight:'700', color:'var(--teal-700)', fontSize:'1rem' }}>
                  {new Date(apt.scheduled_at).toLocaleTimeString('es-NI',{hour:'2-digit',minute:'2-digit'})}
                </div>
              </div>
              <Avatar name={apt.patients?.profiles?.full_name} size={40} />
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:'600', fontSize:'0.9375rem', color:'var(--slate-800)' }}>{apt.patients?.profiles?.full_name || '—'}</div>
                <div style={{ fontSize:'0.8rem', color:'var(--slate-500)' }}>{apt.treatments_catalog?.name || apt.reason || 'Consulta general'}</div>
              </div>
              <Badge variant={apt.status}>{STATUS_LABELS[apt.status]}</Badge>
              <div style={{ display:'flex', gap:'8px' }}>
                {apt.status === 'confirmed' && <Button size="sm" onClick={() => startAppt(apt.id)}>Iniciar</Button>}
                {apt.status === 'in_progress' && <>
                  <Button size="sm" variant="outline" onClick={() => navigate(`/dentist/clinical-record/${apt.patients?.id}`)}>Historial</Button>
                  <Button size="sm" onClick={() => completeAppt(apt.id)}>Completar</Button>
                </>}
                {apt.status === 'scheduled' && <Button size="sm" variant="outline" onClick={() => navigate(`/dentist/clinical-record/${apt.patients?.id}`)}>Ver paciente</Button>}
              </div>
            </div>
          ))
        }
      </div>
    </div>
  )
}
