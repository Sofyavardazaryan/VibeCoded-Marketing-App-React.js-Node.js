import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { format, addDays, startOfWeek, eachDayOfInterval, isSameDay, isToday, isPast } from 'date-fns'
import { Clock, Globe, ChevronLeft, ChevronRight, CalendarDays, ArrowRight, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card.jsx'
import { Button } from '../ui/Button.jsx'
import { Select } from '../ui/Select.jsx'

const timezones = [
  { value: 'UTC',                  label: 'UTC +00:00' },
  { value: 'America/New_York',     label: 'Eastern  −05:00' },
  { value: 'America/Chicago',      label: 'Central  −06:00' },
  { value: 'America/Denver',       label: 'Mountain −07:00' },
  { value: 'America/Los_Angeles',  label: 'Pacific  −08:00' },
  { value: 'Europe/London',        label: 'London   +00:00' },
  { value: 'Europe/Paris',         label: 'Paris    +01:00' },
  { value: 'Asia/Tokyo',           label: 'Tokyo    +09:00' },
  { value: 'Asia/Singapore',       label: 'Singapore +08:00' },
  { value: 'Australia/Sydney',     label: 'Sydney   +11:00' },
]

// Engagement benchmarks by hour — industry research averages
const heat = {
  '06:00': 45, '07:00': 62, '08:00': 78, '09:00': 88,
  '10:00': 92, '11:00': 85, '12:00': 76, '13:00': 70,
  '14:00': 74, '15:00': 72, '16:00': 68, '17:00': 65,
  '18:00': 71, '19:00': 63, '20:00': 55, '21:00': 42,
}

const timeGroups = [
  { label: 'Morning',   slots: ['06:00','07:00','08:00','09:00','10:00','11:00'] },
  { label: 'Afternoon', slots: ['12:00','13:00','14:00','15:00','16:00','17:00'] },
  { label: 'Evening',   slots: ['18:00','19:00','20:00','21:00'] },
]

function heatColor(score, selected) {
  if (selected) return { bar: 'var(--gradient-primary)', text: '#fff', bg: 'var(--color-primary)', border: 'var(--color-primary)' }
  if (score >= 85) return { bar: '#22c55e', text: '#15803d',     bg: 'rgba(34,197,94,0.08)',   border: 'rgba(34,197,94,0.25)' }
  if (score >= 70) return { bar: '#8b5cf6', text: 'var(--color-accent)', bg: 'rgba(139,92,246,0.07)', border: 'rgba(139,92,246,0.2)' }
  return              { bar: 'var(--color-muted-foreground)', text: 'var(--color-muted-foreground)', bg: 'var(--color-muted)', border: 'var(--color-border)' }
}

function formatTime(slot) {
  const [h, m] = slot.split(':')
  const d = new Date(); d.setHours(+h, +m)
  return format(d, 'h:mm a')
}

function tzShortName(tz) {
  return tz === 'UTC' ? 'UTC' : (tz.split('/')[1] || tz).replace(/_/g, ' ')
}

// ── Slot button ────────────────────────────────────────────────────────────────
function SlotButton({ slot, selected, onClick }) {
  const score = heat[slot]
  const c     = heatColor(score, selected)
  const barH  = Math.max(3, Math.round((score / 100) * 14)) // 3–14 px

  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.94 }}
      onClick={() => onClick(slot)}
      className="sched-slot"
      style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '3.25rem',
        borderRadius: '0.625rem',
        border: `1px solid ${c.border}`,
        background: selected ? 'var(--color-primary)' : c.bg,
        color: selected ? '#fff' : c.text,
        fontFamily: 'inherit',
        fontSize: '0.8125rem',
        fontWeight: selected ? '600' : '500',
        cursor: 'pointer',
        transition: 'border-color 0.12s, background 0.12s, color 0.12s, box-shadow 0.12s',
        boxShadow: selected ? '0 0 0 3px rgba(192,57,43,0.2)' : 'none',
        paddingBottom: `${barH + 2}px`,
      }}
    >
      {slot}

      {/* Engagement bar */}
      <span style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: `${barH}px`,
        background: selected ? 'rgba(255,255,255,0.3)' : c.bar,
        opacity: selected ? 1 : 0.5,
        borderRadius: '0 0 0.5rem 0.5rem',
      }} />
    </motion.button>
  )
}

// ── Day cell ───────────────────────────────────────────────────────────────────
function DayCell({ day, campaigns, selected, onClick, index }) {
  const today = isToday(day)
  const past  = isPast(day) && !today
  const count = campaigns.length

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      onClick={() => !past && onClick(day)}
      className="sched-day"
      style={{
        position: 'relative',
        borderRadius: '0.875rem',
        border: selected
          ? '2px solid var(--color-primary)'
          : today
            ? '1px solid rgba(192,57,43,0.35)'
            : '1px solid var(--color-border)',
        padding: '0.875rem 0.75rem',
        minHeight: '9.5rem',
        background: selected
          ? 'rgba(192,57,43,0.06)'
          : today
            ? 'rgba(192,57,43,0.025)'
            : 'var(--color-background)',
        cursor: past ? 'default' : 'pointer',
        opacity: past ? 0.38 : 1,
        transition: 'border-color 0.15s, background 0.15s, box-shadow 0.15s',
        boxShadow: selected ? '0 0 0 4px rgba(192,57,43,0.12)' : 'none',
      }}
    >
      {/* Today pulse dot */}
      {today && (
        <span style={{
          position: 'absolute',
          top: '0.625rem',
          left: '0.625rem',
          width: '0.375rem',
          height: '0.375rem',
          borderRadius: '50%',
          background: 'var(--color-primary)',
          boxShadow: '0 0 0 3px rgba(192,57,43,0.2)',
          animation: 'pulse 2s ease-in-out infinite',
        }} />
      )}

      {/* Day name */}
      <p style={{
        fontSize: '0.6875rem',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        color: selected || today ? 'var(--color-primary)' : 'var(--color-muted-foreground)',
        marginBottom: '0.375rem',
        paddingLeft: today ? '0.875rem' : 0,
      }}>
        {format(day, 'EEE')}
      </p>

      {/* Date number */}
      <p style={{
        fontSize: '1.25rem',
        fontWeight: '700',
        lineHeight: 1,
        marginBottom: '0.625rem',
        color: selected ? 'var(--color-primary)' : 'inherit',
      }}>
        {format(day, 'd')}
      </p>

      {/* Campaign chips */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {campaigns.slice(0, 2).map((c) => (
          <div key={c._id || c.id} style={{
            padding: '0.25rem 0.5rem',
            borderRadius: '0.4rem',
            background: 'rgba(192,57,43,0.09)',
            border: '1px solid rgba(192,57,43,0.18)',
          }}>
            <p style={{ fontSize: '0.6rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--color-foreground)' }}>
              {c.name}
            </p>
            <p style={{ fontSize: '0.5875rem', color: 'var(--color-muted-foreground)' }}>
              {format(new Date(c.scheduled_at), 'h:mm a')}
            </p>
          </div>
        ))}
        {count > 2 && (
          <p style={{ fontSize: '0.625rem', color: 'var(--color-muted-foreground)', textAlign: 'center', paddingTop: '0.125rem' }}>
            +{count - 2} more
          </p>
        )}
        {count === 0 && !past && (
          <p style={{ fontSize: '0.625rem', color: 'var(--color-border)', marginTop: '0.125rem' }}>
            —
          </p>
        )}
      </div>
    </motion.div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────
export function SchedulingPanel({ campaigns = [], onCreateClick }) {
  const [currentWeek, setCurrentWeek]     = useState(new Date())
  const [selectedTimezone, setTimezone]   = useState('America/New_York')
  const [selectedDay, setSelectedDay]     = useState(null)
  const [selectedSlot, setSelectedSlot]   = useState(null)

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const weekDays  = eachDayOfInterval({ start: weekStart, end: addDays(weekStart, 6) })

  const scheduled = campaigns
    .filter((c) => c.status === 'scheduled' && c.scheduled_at)
    .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at))

  const campaignsForDay = (day) =>
    scheduled.filter((c) => isSameDay(new Date(c.scheduled_at), day))

  const navigateWeek = (dir) =>
    setCurrentWeek(addDays(currentWeek, dir === 'next' ? 7 : -7))

  const handleDayClick = (day) =>
    setSelectedDay(isSameDay(day, selectedDay) ? null : day)

  const handleSlotClick = (slot) => {
    setSelectedSlot(selectedSlot === slot ? null : slot)
    if (!selectedDay) setSelectedDay(new Date())
  }

  const handleSchedule = () => {
    const date = selectedDay ? new Date(selectedDay) : new Date()
    onCreateClick({
      scheduledDate: format(date, 'yyyy-MM-dd'),
      scheduledTime: selectedSlot || '09:00',
      timezone: selectedTimezone,
    })
    setSelectedDay(null)
    setSelectedSlot(null)
  }

  const resolvedDay  = selectedDay ?? (selectedSlot ? new Date() : null)
  const hasSelection = !!(resolvedDay || selectedSlot)
  const slotScore    = selectedSlot ? heat[selectedSlot] : null

  return (
    <div className="sched-root">

      {/* ── Page header ─────────────────────────────────────────── */}
      <div className="sched-header">
        <div>
          <h2 className="sched-title">Scheduling</h2>
          <p className="sched-subtitle">Pick a day on the calendar, choose a time slot, then launch your campaign</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Globe size={15} style={{ color: 'var(--color-muted-foreground)', flexShrink: 0 }} />
          <Select
            value={selectedTimezone}
            onChange={(e) => setTimezone(e.target.value)}
            options={timezones.map((t) => ({ value: t.value, label: t.label }))}
            style={{ width: '11.5rem' }}
          />
        </div>
      </div>

      {/* ── Week calendar ───────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ borderRadius: '0.625rem', background: 'rgba(192,57,43,0.1)', padding: '0.5rem' }}>
                <CalendarDays size={16} style={{ color: 'var(--color-primary)' }} />
              </div>
              <div>
                <CardTitle style={{ fontSize: '1rem' }}>
                  {format(weekStart, 'MMMM d')} – {format(addDays(weekStart, 6), 'MMMM d, yyyy')}
                </CardTitle>
                <CardDescription>Click any future day to select it</CardDescription>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Button variant="outline" size="sm" style={{ height: '2rem', width: '2rem', padding: 0 }} onClick={() => navigateWeek('prev')}>
                <ChevronLeft size={14} />
              </Button>
              <Button variant="outline" size="sm" style={{ height: '2rem', padding: '0 0.75rem', fontSize: '0.8rem' }} onClick={() => setCurrentWeek(new Date())}>
                Today
              </Button>
              <Button variant="outline" size="sm" style={{ height: '2rem', width: '2rem', padding: 0 }} onClick={() => navigateWeek('next')}>
                <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="scheduling-calendar-grid">
            {weekDays.map((day, i) => (
              <DayCell
                key={day.toISOString()}
                day={day}
                campaigns={campaignsForDay(day)}
                selected={selectedDay && isSameDay(day, selectedDay)}
                onClick={handleDayClick}
                index={i}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Bottom: time picker + summary ───────────────────────── */}
      <div className="sched-bottom">

        {/* Time picker */}
        <Card style={{ flex: '1 1 0' }}>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ borderRadius: '0.625rem', background: 'rgba(139,92,246,0.1)', padding: '0.5rem' }}>
                <Clock size={16} style={{ color: 'var(--color-accent)' }} />
              </div>
              <div>
                <CardTitle style={{ fontSize: '1rem' }}>Time Slots</CardTitle>
                <CardDescription>
                  {selectedDay ? `For ${format(selectedDay, 'EEE, MMM d')}` : 'Choosing defaults to today'}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

            {/* Heat legend */}
            <div className="sched-legend">
              <span className="sched-legend-dot" style={{ background: '#22c55e' }} />
              <span>High</span>
              <span className="sched-legend-dot" style={{ background: '#8b5cf6' }} />
              <span>Medium</span>
              <span className="sched-legend-dot" style={{ background: 'var(--color-muted-foreground)' }} />
              <span>Low</span>
              <span style={{ marginLeft: 'auto', color: 'var(--color-muted-foreground)' }}>
                open rate
              </span>
            </div>

            {/* Slot groups */}
            {timeGroups.map(({ label, slots }) => (
              <div key={label}>
                <p className="sched-group-label">{label}</p>
                <div className="sched-slots-grid">
                  {slots.map((slot) => (
                    <SlotButton
                      key={slot}
                      slot={slot}
                      selected={selectedSlot === slot}
                      onClick={handleSlotClick}
                    />
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Summary / CTA */}
        <Card className="sched-summary-card">
          <CardContent style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1.5rem' }}>
            <AnimatePresence mode="wait">
              {hasSelection ? (
                <motion.div
                  key="selected"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}
                >
                  {/* Appointment card */}
                  <div className="sched-appt-card">
                    <div className="sched-appt-badge">
                      <CheckCircle2 size={12} strokeWidth={2.5} />
                      Slot selected
                    </div>

                    <p className="sched-appt-dayname">
                      {resolvedDay ? format(resolvedDay, 'EEEE') : '—'}
                    </p>
                    <p className="sched-appt-date">
                      {resolvedDay ? format(resolvedDay, 'MMMM d, yyyy') : '—'}
                    </p>

                    <div className="sched-appt-time">
                      <Clock size={15} strokeWidth={1.75} style={{ color: 'var(--color-muted-foreground)', flexShrink: 0 }} />
                      <span>{selectedSlot ? formatTime(selectedSlot) : 'No time yet'}</span>
                      {selectedSlot && (
                        <span className="sched-appt-tz">{tzShortName(selectedTimezone)}</span>
                      )}
                    </div>

                    {slotScore && (
                      <div className="sched-engagement">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>Engagement score</span>
                          <span style={{
                            fontSize: '0.8125rem',
                            fontWeight: '700',
                            color: slotScore >= 85 ? '#22c55e' : slotScore >= 70 ? '#8b5cf6' : 'var(--color-muted-foreground)',
                          }}>
                            {slotScore}%
                          </span>
                        </div>
                        <div className="sched-engagement-track">
                          <motion.div
                            className="sched-engagement-fill"
                            initial={{ width: 0 }}
                            animate={{ width: `${slotScore}%` }}
                            transition={{ duration: 0.5, ease: 'easeOut' }}
                            style={{
                              background: slotScore >= 85
                                ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                                : slotScore >= 70
                                  ? 'linear-gradient(90deg, #8b5cf6, #7c3aed)'
                                  : 'var(--color-muted-foreground)',
                            }}
                          />
                        </div>
                        {slotScore >= 85 && (
                          <p style={{ fontSize: '0.6875rem', color: '#22c55e', marginTop: '0.375rem' }}>Peak send time — high open rate expected</p>
                        )}
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={handleSchedule}
                    style={{
                      width: '100%',
                      gap: '0.5rem',
                      background: 'var(--gradient-primary)',
                      border: 'none',
                      fontWeight: '600',
                      boxShadow: '0 4px 14px rgba(192,57,43,0.3)',
                    }}
                  >
                    Create Campaign
                    <ArrowRight size={15} />
                  </Button>

                  <button
                    onClick={() => { setSelectedDay(null); setSelectedSlot(null) }}
                    style={{
                      background: 'none', border: 'none',
                      fontSize: '0.8125rem', color: 'var(--color-muted-foreground)',
                      cursor: 'pointer', textAlign: 'center', padding: '0.25rem',
                    }}
                  >
                    Clear selection
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.875rem', textAlign: 'center', padding: '1rem' }}
                >
                  <div className="sched-empty-icon">
                    <CalendarDays size={22} style={{ color: 'var(--color-muted-foreground)' }} />
                  </div>
                  <div>
                    <p style={{ fontWeight: '600', fontSize: '0.9375rem', marginBottom: '0.25rem' }}>No slot selected</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-muted-foreground)', lineHeight: 1.55 }}>
                      Choose a day from the calendar above and a time slot to see your summary here
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Upcoming campaigns */}
            {scheduled.length > 0 && (
              <div className="sched-upcoming">
                <p className="sched-upcoming-label">Upcoming</p>
                {scheduled.slice(0, 3).map((c) => (
                  <div key={c._id || c.id} className="sched-upcoming-item">
                    <div className="sched-upcoming-dot" />
                    <span style={{ flex: 1, fontSize: '0.8125rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.name}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)', whiteSpace: 'nowrap' }}>
                      {format(new Date(c.scheduled_at), 'MMM d · h:mm a')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  )
}
