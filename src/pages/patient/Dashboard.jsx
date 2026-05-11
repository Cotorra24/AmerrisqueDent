import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { StatCard, Badge, EmptyState } from '../../components/ui'
import PageHeader from '../../components/ui/PageHeader'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/ui/Button'

const STATUS_LABELS = { scheduled:'Programada', confirmed:'Confirmada', in_progress:'En curso', completed:'Completada', cancelled:'Cancelada', no_show:'No asistió' }

export default function PatientDashboard() {
  const { profile } = useAuth()
  const [data, setData] = useState({ upcoming:[], patient:null, pendingAmount:0 })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => { if(profile?.id) load() }, [profile])

  async function load() {
    const { data: patient } = await supabase.from('patients').select('id, cedula, date_of_birth, gender, blood_type, allergies').eq('profile_id', profile.id).single()
    if (!patient) { setLoading(false); return }

    const [apptRes, payRes] = await Promise.all([
      supabase.from('appointments').select(`id, scheduled_at, status, reason,
        dentists(profiles(full_name), specialty),
        treatments_catalog(name)
      `).eq('patient_id', patient.id).gte('scheduled_at', new Date().toISOString()).order('scheduled_at').limit(5),
      supabase.from('payments').select('amount, status').eq('patient_id', patient.id).in('status', ['pending','overdue'])
    ])

    const pendingAmount = (payRes.data || []).reduce((s, p) => s + parseFloat(p.amount), 0)
    setData({ upcoming: apptRes.data || [], patient, pendingAmount })
    setLoading(false)
  }

  const nextAppt = data.upcoming[0]

  return (
    <div>
      <PageHeader title={`Hola, ${profile?.full_name?.split(' ')[0] || 'paciente'} 👋`}
        subtitle="Tu portal de salud dental"
      />

      {/* Next appointment highlight */}
      {nextAppt && (
        <div style={{ background:'linear-gradient(135deg, var(--teal-700), var(--teal-500))', borderRadius:'var(--radius-xl)', padding:'24px', marginBottom:24, color:'white', position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', right:-30, top:-30, width:180, height:180, borderRadius:'50%', background:'rgba(255,255,255,0.05)' }} />
          <div style={{ position:'relative' }}>
            <div style={{ fontSize:'0.75rem', fontWeight:'600', textTransform:'uppercase', letterSpacing:'0.1em', opacity:0.7, marginBottom:6 }}>Tu próxima cita</div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:'700', marginBottom:4 }}>
              {new Date(nextAppt.scheduled_at).toLocaleDateString('es-NI',{weekday:'long', day:'2-digit', month:'long'})}
            </div>
            <div style={{ opacity:0.85, fontSize:'0.95rem', marginBottom:12 }}>
              🕐 {new Date(nextAppt.scheduled_at).toLocaleTimeString('es-NI',{hour:'2-digit',minute:'2-digit'})} · Dr. {nextAppt.dentists?.profiles?.full_name || '—'}
            </div>
            <div style={{ opacity:0.75, fontSize:'0.875rem' }}>{nextAppt.treatments_catalog?.name || nextAppt.reason || 'Consulta dental'}</div>
          </div>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:16, marginBottom:24 }}>
        <StatCard label="Citas próximas" value={data.upcoming.length} color="teal"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>}
          subtitle="Agendadas" />
        <StatCard label="Saldo pendiente" value={`C$ ${data.pendingAmount.toLocaleString('es-NI',{minimumFractionDigits:0})}`} color={data.pendingAmount > 0 ? 'red' : 'green'}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>}
          subtitle={data.pendingAmount > 0 ? 'Por pagar' : 'Al día ✓'} />
      </div>

      {/* Upcoming list */}
      <div style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)', overflow:'hidden', marginBottom:20 }}>
        <div style={{ padding:'20px 24px', borderBottom:'1px solid var(--slate-100)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h3 style={{ fontFamily:'var(--font-display)', color:'var(--teal-800)' }}>Próximas citas</h3>
          <Button size="sm" variant="outline" onClick={() => navigate('/patient/appointments')}>Ver todas</Button>
        </div>
        {data.upcoming.length === 0
          ? <EmptyState icon="📅" title="Sin citas próximas" description="Agenda una cita con tu odontólogo." action={<Button onClick={() => navigate('/patient/appointments')}>Agendar cita</Button>} />
          : data.upcoming.slice(0,3).map((apt, i) => (
            <div key={apt.id} style={{ display:'flex', alignItems:'center', gap:16, padding:'14px 24px', borderTop: i>0?'1px solid var(--slate-100)':'none' }}>
              <div style={{ width:48, height:48, background:'var(--teal-50)', borderRadius:'var(--radius-md)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <div style={{ fontSize:'1rem', fontWeight:'700', color:'var(--teal-700)', lineHeight:1 }}>{new Date(apt.scheduled_at).getDate()}</div>
                <div style={{ fontSize:'0.65rem', color:'var(--teal-500)', fontWeight:'600' }}>{new Date(apt.scheduled_at).toLocaleDateString('es-NI',{month:'short'}).toUpperCase()}</div>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:'600', fontSize:'0.9375rem', color:'var(--slate-800)' }}>{apt.treatments_catalog?.name || apt.reason || 'Consulta'}</div>
                <div style={{ fontSize:'0.8rem', color:'var(--slate-500)' }}>Dr. {apt.dentists?.profiles?.full_name || '—'} · {new Date(apt.scheduled_at).toLocaleTimeString('es-NI',{hour:'2-digit',minute:'2-digit'})}</div>
              </div>
              <Badge variant={apt.status}>{STATUS_LABELS[apt.status]}</Badge>
            </div>
          ))
        }
      </div>

      {/* Quick links */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:12 }}>
        {[
          { icon:'📋', title:'Historial clínico', desc:'Ver tus registros médicos', to:'/patient/history' },
          { icon:'💳', title:'Mis pagos', desc:'Estado de cuenta y pagos', to:'/patient/payments' },
        ].map(item => (
          <div key={item.to} onClick={() => navigate(item.to)} style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', padding:'20px', cursor:'pointer', transition:'all 0.2s', boxShadow:'var(--shadow-sm)' }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow='var(--shadow-md)'; e.currentTarget.style.transform='translateY(-2px)' }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow='var(--shadow-sm)'; e.currentTarget.style.transform='translateY(0)' }}
          >
            <div style={{ fontSize:'1.5rem', marginBottom:8 }}>{item.icon}</div>
            <div style={{ fontWeight:'600', color:'var(--slate-800)' }}>{item.title}</div>
            <div style={{ fontSize:'0.8rem', color:'var(--slate-500)', marginTop:2 }}>{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
