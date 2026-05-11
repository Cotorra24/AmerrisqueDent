import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { EmptyState } from '../../components/ui'
import PageHeader from '../../components/ui/PageHeader'

export default function PatientHistory() {
  const { profile } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { if(profile?.id) load() }, [profile])

  async function load() {
    const { data: patient } = await supabase.from('patients').select('id').eq('profile_id', profile.id).single()
    if (!patient) { setLoading(false); return }
    const { data } = await supabase.from('clinical_records')
      .select(`id, diagnosis, treatment_given, cost, notes, next_visit_notes, record_date,
        treatments_catalog(name), dentists(profiles(full_name), specialty)`)
      .eq('patient_id', patient.id).order('record_date', { ascending:false })
    setRecords(data || [])
    setLoading(false)
  }

  return (
    <div>
      <PageHeader title="Mi Historial Clínico" subtitle="Registros de tus consultas y tratamientos" />

      {loading ? <div style={{ padding:'40px', textAlign:'center', color:'var(--slate-400)' }}>Cargando...</div>
      : records.length === 0
        ? <EmptyState icon="📋" title="Sin historial" description="Tu historial clínico aparecerá aquí después de tus consultas." />
        : records.map(r => (
          <div key={r.id} style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', padding:'20px', marginBottom:14, boxShadow:'var(--shadow-sm)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14, paddingBottom:14, borderBottom:'1px solid var(--slate-100)' }}>
              <div>
                <div style={{ fontFamily:'var(--font-display)', fontWeight:'700', color:'var(--teal-800)', fontSize:'1rem' }}>
                  {new Date(r.record_date).toLocaleDateString('es-NI',{day:'2-digit', month:'long', year:'numeric'})}
                </div>
                <div style={{ fontSize:'0.82rem', color:'var(--slate-500)', marginTop:3 }}>
                  Dr. {r.dentists?.profiles?.full_name || '—'} {r.dentists?.specialty ? `· ${r.dentists.specialty}` : ''}
                </div>
              </div>
              {r.cost > 0 && (
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:'0.7rem', color:'var(--slate-400)', fontWeight:'600', textTransform:'uppercase', letterSpacing:'0.05em' }}>Costo</div>
                  <div style={{ fontWeight:'700', color:'var(--teal-700)', fontSize:'1.1rem' }}>C$ {parseFloat(r.cost).toLocaleString()}</div>
                </div>
              )}
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div>
                <div style={{ fontSize:'0.72rem', fontWeight:'600', color:'var(--slate-400)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>Diagnóstico</div>
                <div style={{ fontSize:'0.9rem', color:'var(--slate-700)', lineHeight:1.5 }}>{r.diagnosis || '—'}</div>
              </div>
              <div>
                <div style={{ fontSize:'0.72rem', fontWeight:'600', color:'var(--slate-400)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>Tratamiento</div>
                <div style={{ fontSize:'0.9rem', color:'var(--slate-700)', lineHeight:1.5 }}>{r.treatment_given || r.treatments_catalog?.name || '—'}</div>
              </div>
              {r.notes && <div style={{ gridColumn:'1/-1' }}>
                <div style={{ fontSize:'0.72rem', fontWeight:'600', color:'var(--slate-400)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>Notas del doctor</div>
                <div style={{ fontSize:'0.875rem', color:'var(--slate-600)', lineHeight:1.5 }}>{r.notes}</div>
              </div>}
              {r.next_visit_notes && (
                <div style={{ gridColumn:'1/-1', background:'var(--teal-50)', padding:'12px 16px', borderRadius:'var(--radius-md)', borderLeft:'3px solid var(--teal-400)' }}>
                  <div style={{ fontSize:'0.72rem', fontWeight:'700', color:'var(--teal-700)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>📅 Indicaciones para tu próxima visita</div>
                  <div style={{ fontSize:'0.875rem', color:'var(--teal-900)', lineHeight:1.5 }}>{r.next_visit_notes}</div>
                </div>
              )}
            </div>
          </div>
        ))
      }
    </div>
  )
}
