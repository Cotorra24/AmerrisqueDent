import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, EmptyState, Avatar } from '../../components/ui'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'

const STATUS_LABELS = { scheduled:'Programada', confirmed:'Confirmada', in_progress:'En curso', completed:'Completada', cancelled:'Cancelada', no_show:'No asistió' }
const DAYS = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

export default function ReceptionistCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { loadMonth() }, [currentDate])

  async function loadMonth() {
    setLoading(true)
    const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
    const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59)
    const { data } = await supabase
      .from('appointments')
      .select(`id, scheduled_at, status, reason, patients(profiles(full_name)), dentists(profiles(full_name)), treatments_catalog(name)`)
      .gte('scheduled_at', start.toISOString())
      .lte('scheduled_at', end.toISOString())
      .order('scheduled_at')
    setAppointments(data || [])
    setLoading(false)
  }

  function getDaysInMonth() {
    const year = currentDate.getFullYear(), month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const days = []
    for (let i = 0; i < firstDay; i++) days.push(null)
    for (let d = 1; d <= daysInMonth; d++) days.push(new Date(year, month, d))
    return days
  }

  function getApptForDay(date) {
    if (!date) return []
    return appointments.filter(a => {
      const d = new Date(a.scheduled_at)
      return d.getDate() === date.getDate() && d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear()
    })
  }

  function isSameDay(a, b) {
    return a && b && a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
  }

  const selectedAppts = getApptForDay(selectedDate)
  const days = getDaysInMonth()
  const today = new Date()

  return (
    <div>
      <PageHeader title="Calendario de Citas" subtitle="Vista mensual de todas las citas" />
      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:'20px', alignItems:'start' }}>
        {/* Calendar grid */}
        <div style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)', overflow:'hidden' }}>
          {/* Header */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'20px 24px', borderBottom:'1px solid var(--slate-100)' }}>
            <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth()-1,1))}
              style={{ width:32, height:32, border:'1px solid var(--slate-300)', borderRadius:'var(--radius-md)', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>‹</button>
            <h3 style={{ fontFamily:'var(--font-display)', color:'var(--teal-800)', fontSize:'1.1rem' }}>
              {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h3>
            <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth()+1,1))}
              style={{ width:32, height:32, border:'1px solid var(--slate-300)', borderRadius:'var(--radius-md)', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>›</button>
          </div>
          {/* Day names */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7, 1fr)', background:'var(--slate-50)' }}>
            {DAYS.map(d => <div key={d} style={{ padding:'8px 0', textAlign:'center', fontSize:'0.75rem', fontWeight:'600', color:'var(--slate-500)', letterSpacing:'0.05em' }}>{d}</div>)}
          </div>
          {/* Days */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7, 1fr)', gap:'0' }}>
            {days.map((day, i) => {
              const appts = day ? getApptForDay(day) : []
              const isToday = isSameDay(day, today)
              const isSelected = isSameDay(day, selectedDate)
              return (
                <div key={i} onClick={() => day && setSelectedDate(day)}
                  style={{
                    minHeight:'80px', padding:'8px 6px',
                    borderTop:'1px solid var(--slate-100)',
                    borderLeft: (i % 7) !== 0 ? '1px solid var(--slate-100)' : 'none',
                    cursor: day ? 'pointer' : 'default',
                    background: isSelected ? 'var(--teal-50)' : 'white',
                    transition:'background 0.15s'
                  }}
                  onMouseEnter={e => { if(day && !isSelected) e.currentTarget.style.background='var(--slate-50)' }}
                  onMouseLeave={e => { if(!isSelected) e.currentTarget.style.background='white' }}
                >
                  {day && (
                    <>
                      <div style={{
                        width:24, height:24, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:'0.8125rem', fontWeight: isToday ? '700' : '400',
                        background: isToday ? 'var(--teal-600)' : 'transparent',
                        color: isToday ? 'white' : isSelected ? 'var(--teal-700)' : 'var(--slate-700)',
                        marginBottom:'4px'
                      }}>{day.getDate()}</div>
                      {appts.slice(0,3).map(a => (
                        <div key={a.id} style={{
                          fontSize:'0.68rem', padding:'2px 5px', borderRadius:'4px', marginBottom:'2px',
                          background: { scheduled:'#eff6ff', confirmed:'#ecfdf5', completed:'#f0fdf4', cancelled:'#fef2f2', in_progress:'#fef3c7' }[a.status] || '#f3f4f6',
                          color: { scheduled:'#2563eb', confirmed:'#059669', completed:'#16a34a', cancelled:'#dc2626', in_progress:'#d97706' }[a.status] || '#6b7280',
                          overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                          fontWeight:'500', lineHeight:'1.4'
                        }}>
                          {new Date(a.scheduled_at).toLocaleTimeString('es-NI',{hour:'2-digit',minute:'2-digit'})} {a.patients?.profiles?.full_name?.split(' ')[0] || ''}
                        </div>
                      ))}
                      {appts.length > 3 && <div style={{ fontSize:'0.65rem', color:'var(--slate-400)', marginTop:'1px' }}>+{appts.length-3} más</div>}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Day detail */}
        <div style={{ background:'white', borderRadius:'var(--radius-lg)', border:'1px solid var(--slate-200)', boxShadow:'var(--shadow-sm)', overflow:'hidden', position:'sticky', top:'20px' }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--slate-100)', background:'var(--teal-50)' }}>
            <div style={{ fontSize:'0.75rem', color:'var(--teal-600)', fontWeight:'600', textTransform:'uppercase', letterSpacing:'0.08em' }}>
              {DAYS[selectedDate.getDay()]}
            </div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1.4rem', fontWeight:'700', color:'var(--teal-900)' }}>
              {selectedDate.getDate()} de {MONTHS[selectedDate.getMonth()]}
            </div>
            <div style={{ fontSize:'0.8rem', color:'var(--teal-600)', marginTop:'2px' }}>{selectedAppts.length} citas</div>
          </div>
          <div style={{ padding:'12px', maxHeight:'500px', overflowY:'auto' }}>
            {selectedAppts.length === 0
              ? <EmptyState icon="✨" title="Sin citas" description="No hay citas para este día." />
              : selectedAppts.map(apt => (
                <div key={apt.id} style={{ padding:'12px', borderRadius:'var(--radius-md)', marginBottom:'8px', background:'var(--slate-50)', border:'1px solid var(--slate-200)' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'6px' }}>
                    <div style={{ fontWeight:'700', color:'var(--teal-700)', fontSize:'0.875rem' }}>
                      {new Date(apt.scheduled_at).toLocaleTimeString('es-NI',{hour:'2-digit',minute:'2-digit'})}
                    </div>
                    <Badge variant={apt.status}>{STATUS_LABELS[apt.status]}</Badge>
                  </div>
                  <div style={{ fontWeight:'600', fontSize:'0.9rem', color:'var(--slate-800)' }}>{apt.patients?.profiles?.full_name || '—'}</div>
                  <div style={{ fontSize:'0.78rem', color:'var(--slate-500)', marginTop:'2px' }}>Dr. {apt.dentists?.profiles?.full_name || '—'}</div>
                  {(apt.treatments_catalog?.name || apt.reason) && (
                    <div style={{ fontSize:'0.78rem', color:'var(--slate-400)', marginTop:'2px' }}>📋 {apt.treatments_catalog?.name || apt.reason}</div>
                  )}
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  )
}
