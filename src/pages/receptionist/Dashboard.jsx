import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { StatCard, Badge, EmptyState, Avatar } from '../../components/ui'
import PageHeader from '../../components/ui/PageHeader'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/ui/Button'

const STATUS_LABELS = { scheduled:'Programada', confirmed:'Confirmada', in_progress:'En curso', completed:'Completada', cancelled:'Cancelada', no_show:'No asistió' }

export default function ReceptionistDashboard() {
  const [todayAppts, setTodayAppts] = useState([])
  const [stats, setStats] = useState({ today:0, pending:0, patients:0 })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => { load() }, [])

  async function load() {
    const todayStart = new Date(); todayStart.setHours(0,0,0,0)
    const todayEnd = new Date(); todayEnd.setHours(23,59,59,999)

    const [apptRes, pendRes, patsRes] = await Promise.all([
      supabase.from('appointments').select(`id, scheduled_at, status, reason,
        patients(profiles(full_name, phone)),
        dentists(profiles(full_name)),
        treatments_catalog(name)
      `).gte('scheduled_at', todayStart.toISOString()).lte('scheduled_at', todayEnd.toISOString()).order('scheduled_at'),
      supabase.from('payments').select('id', { count:'exact', head:true }).eq('status','pending'),
      supabase.from('patients').select('id', { count:'exact', head:true }).eq('is_active', true)
    ])

    setTodayAppts(apptRes.data || [])
    setStats({ today: apptRes.data?.length || 0, pending: pendRes.count || 0, patients: patsRes.count || 0 })
    setLoading(false)
  }

  async function updateStatus(id, status) {
    await supabase.from('appointments').update({ status }).eq('id', id)
    load()
  }

  return (
    <div>
      <PageHeader title="Panel de Recepción"
        subtitle={new Date().toLocaleDateString('es-NI',{weekday:'long', year:'numeric', month:'long', day:'numeric'})}
        actions={<Button onClick={() => navigate('/receptionist/appointments')}>+ Nueva cita</Button>}
      />

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'16px', marginBottom:'28px' }}>
        <StatCard label="Citas hoy" value={stats.today} color="teal"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>} />
        <StatCard label="Pagos pendientes" value={stats.pending} color="gold"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>} />
        <StatCard label="Pacientes activos" value={stats.patients} color="blue"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>} />
      </div>

      <div style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)', overflow:'hidden' }}>
        <div style={{ padding:'20px 24px', borderBottom:'1px solid var(--slate-100)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h3 style={{ fontFamily:'var(--font-display)', color:'var(--teal-800)' }}>Citas de hoy</h3>
          <Button size="sm" variant="outline" onClick={() => navigate('/receptionist/calendar')}>Ver calendario</Button>
        </div>
        {loading ? <div style={{ padding:'40px', textAlign:'center', color:'var(--slate-400)' }}>Cargando...</div>
        : todayAppts.length === 0
          ? <EmptyState icon="📅" title="Sin citas hoy" description="No hay citas programadas para hoy." action={<Button onClick={() => navigate('/receptionist/appointments')}>Agendar cita</Button>} />
          : todayAppts.map((apt, i) => (
            <div key={apt.id} style={{ display:'flex', alignItems:'center', gap:'16px', padding:'14px 24px', borderTop: i > 0 ? '1px solid var(--slate-100)' : 'none' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--slate-50)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{ width:'52px', textAlign:'center', flexShrink:0 }}>
                <div style={{ fontWeight:'700', color:'var(--teal-700)', fontSize:'1rem' }}>
                  {new Date(apt.scheduled_at).toLocaleTimeString('es-NI',{hour:'2-digit',minute:'2-digit'})}
                </div>
              </div>
              <Avatar name={apt.patients?.profiles?.full_name} size={38} />
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:'600', fontSize:'0.9375rem', color:'var(--slate-800)' }}>{apt.patients?.profiles?.full_name || '—'}</div>
                <div style={{ fontSize:'0.8rem', color:'var(--slate-500)', marginTop:'1px' }}>
                  Dr. {apt.dentists?.profiles?.full_name || '—'} · {apt.treatments_catalog?.name || apt.reason || 'Consulta'}
                </div>
              </div>
              <Badge variant={apt.status}>{STATUS_LABELS[apt.status]}</Badge>
              {apt.status === 'scheduled' && (
                <div style={{ display:'flex', gap:'6px' }}>
                  <Button size="sm" variant="outline" onClick={() => updateStatus(apt.id, 'confirmed')}>Confirmar</Button>
                  <Button size="sm" variant="secondary" onClick={() => updateStatus(apt.id, 'cancelled')}>Cancelar</Button>
                </div>
              )}
              {apt.status === 'confirmed' && (
                <Button size="sm" onClick={() => updateStatus(apt.id, 'completed')}>Marcar completada</Button>
              )}
            </div>
          ))
        }
      </div>
    </div>
  )
}
