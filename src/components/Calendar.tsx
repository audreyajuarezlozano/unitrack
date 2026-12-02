import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { buildOfficialEvents, SEMESTER_TITLE } from '../calendar/official2026'
import { findFilter } from '../calendar/filters'
import { inkOn, isSignalId, SIGNALS } from '../calendar/signals'
import { addDays, addMonths, formatLongDate, parseDateKey, startOfWeek, toDateKey } from '../lib/dates'
import type { UniversityEvent } from '../types'
import Icon from './Icon'
import CalendarFilter from './CalendarFilter'
import SemesterCalendar from './SemesterCalendar'
import SignalIcon from './SignalIcon'

type CalendarView = 'semestre' | 'mes' | 'semana' | 'dia'

const VIEWS: { id: CalendarView; label: string }[] = [
  { id: 'semestre', label: 'Semestre' },
  { id: 'mes', label: 'Mes' },
  { id: 'semana', label: 'Semana' },
  { id: 'dia', label: 'Día' },
]

const WEEKDAYS_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

/** Colores del evento: se pasan como variables CSS para que cada tipo tenga el suyo. */
const signalStyle = (signal?: string) => {
  const def = isSignalId(signal) ? SIGNALS[signal] : SIGNALS['course-adjustment']
  return { '--signal': def.color, '--signal-ink': def.color, '--signal-text': inkOn(def.color) } as CSSProperties
}
const signalMeta = (signal?: string) => (isSignalId(signal) ? SIGNALS[signal] : SIGNALS['course-adjustment'])
const timeLabel = (event: UniversityEvent) => (event.start === '00:00' && event.end === '23:59' ? 'Todo el día' : event.start)

export default function Calendar() {
  const initialToday = useMemo(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
  }, [])
  const events = useMemo(() => buildOfficialEvents(), [])
  const [view, setView] = useState<CalendarView>('semestre')
  const [activeDate, setActiveDate] = useState(initialToday)
  const [typeFilter, setTypeFilter] = useState('')
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<UniversityEvent | null>(null)
  const closeEventButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!selectedEvent) return
    closeEventButtonRef.current?.focus()

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedEvent(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [selectedEvent])

  const monthDays = useMemo(() => {
    const first = new Date(activeDate.getFullYear(), activeDate.getMonth(), 1)
    const gridStart = startOfWeek(first)
    return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index))
  }, [activeDate])

  const weekDays = useMemo(() => {
    const first = startOfWeek(activeDate)
    return Array.from({ length: 7 }, (_, index) => addDays(first, index))
  }, [activeDate])

  const filterSignals = useMemo(() => {
    const option = findFilter(typeFilter)
    return option ? new Set<string>(option.signals) : null
  }, [typeFilter])

  const periodEvents = useMemo(() => {
    if (view === 'semestre') return events

    if (view === 'mes') {
      return events.filter((event) => {
        const date = parseDateKey(event.date)
        return (
          date?.getFullYear() === activeDate.getFullYear() &&
          date.getMonth() === activeDate.getMonth()
        )
      })
    }

    if (view === 'semana') {
      const first = startOfWeek(activeDate)
      const last = addDays(first, 6)
      return events.filter((event) => event.date >= toDateKey(first) && event.date <= toDateKey(last))
    }

    return events.filter((event) => event.date === toDateKey(activeDate))
  }, [activeDate, events, view])

  const visibleEvents = useMemo(() => (filterSignals ? periodEvents.filter((event) => filterSignals.has(event.signal ?? '')) : periodEvents), [periodEvents, filterSignals])

  const title = useMemo(() => {
    if (view === 'semestre') return SEMESTER_TITLE
    if (view === 'mes') {
      const month = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' }).format(activeDate)
      return month.charAt(0).toUpperCase() + month.slice(1)
    }
    if (view === 'semana') {
      const first = startOfWeek(activeDate)
      const last = addDays(first, 6)
      const startLabel = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(first)
      const endLabel = new Intl.DateTimeFormat('es-MX', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(last)
      return `${startLabel} - ${endLabel}`
    }
    return formatLongDate(activeDate)
  }, [activeDate, view])

  const eventsForDate = (date: Date) => {
    const key = toDateKey(date)
    return visibleEvents
      .filter((event) => event.date === key)
      .sort((a, b) => a.start.localeCompare(b.start))
  }

  const movePeriod = (direction: -1 | 1) => {
    setActiveDate((current) => {
      if (view === 'mes') return addMonths(current, direction)
      if (view === 'semana') return addDays(current, direction * 7)
      return addDays(current, direction)
    })
  }

  const goToToday = () => {
    setActiveDate(initialToday)
  }

  const jumpToDate = (value: string) => {
    const parsed = parseDateKey(value)
    if (!parsed) return
    setActiveDate(parsed)
    if (view === 'semestre') setSelectedDay(value)
  }

  const renderEventButton = (event: UniversityEvent, compact = false) => {
    const signal = signalMeta(event.signal)
    return (
      <button
        className={`calendar-event${compact ? ' calendar-event--compact' : ''}`}
        style={signalStyle(event.signal)}
        key={event.id}
        type="button"
        onClick={() => setSelectedEvent(event)}
        aria-label={`${event.title}, ${timeLabel(event)}`}
      >
        <SignalIcon signal={event.signal} />
        <span className="calendar-event__time">{timeLabel(event) === 'Todo el día' ? '' : event.start}</span>
        <span className="calendar-event__title">{event.title}</span>
      </button>
    )
  }

  return (
    <section className="calendar-page" aria-labelledby="calendar-title">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Calendario escolar</p>
          <h1 id="calendar-title">{title}</h1>
        </div>
      </header>

      <div className="calendar-toolbar" data-tutorial="calendar-toolbar">
        <fieldset className="segmented-control">
          <legend className="sr-only">Vista del calendario</legend>
          {VIEWS.map((item) => (
            <button key={item.id} className={view === item.id ? 'is-active' : ''} type="button" aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.label}</button>
          ))}
        </fieldset>

        {view !== 'semestre' && (
          <div className="calendar-period-nav" aria-label="Navegar por periodos">
            <button type="button" className="icon-button" onClick={() => movePeriod(-1)} aria-label="Periodo anterior"><Icon name="chevron-left" /></button>
            <button type="button" className="button button--secondary" onClick={goToToday}>Hoy</button>
            <button type="button" className="icon-button" onClick={() => movePeriod(1)} aria-label="Periodo siguiente"><Icon name="chevron-right" /></button>
          </div>
        )}

        <CalendarFilter value={typeFilter} onChange={setTypeFilter} onJumpToDate={jumpToDate} />
      </div>


      {view !== 'semestre' && (
        <div className="calendar-legend" aria-label="Tipos de evento en este periodo">
          {[...new Set(visibleEvents.map((event) => event.signal))].map((signal) => (
            <span className="calendar-legend__item" style={signalStyle(signal)} key={signal}>
              <SignalIcon signal={signal} />
              {signalMeta(signal).label}
            </span>
          ))}
        </div>
      )}

      {view === 'semestre' && <SemesterCalendar events={events} today={initialToday} highlight={filterSignals} selected={selectedDay} onSelect={setSelectedDay} />}

      {view === 'mes' && (
        <div className="calendar-month" role="grid" aria-label={`Calendario de ${title}`}>
          {WEEKDAYS_SHORT.map((weekday) => (
            <div className="calendar-weekday" role="columnheader" key={weekday}>{weekday}</div>
          ))}
          {monthDays.map((date) => {
            const dateEvents = eventsForDate(date)
            const isOutside = date.getMonth() !== activeDate.getMonth()
            const isToday = toDateKey(date) === toDateKey(initialToday)
            const isSelected = toDateKey(date) === toDateKey(activeDate)
            return (
              <div
                className={`calendar-day-cell${isOutside ? ' is-outside' : ''}${isToday ? ' is-today' : ''}${isSelected ? ' is-selected' : ''}`}
                role="gridcell"
                key={toDateKey(date)}
              >
                <button
                  type="button"
                  className="calendar-day-number"
                  onClick={() => setActiveDate(date)}
                  aria-label={formatLongDate(date)}
                  aria-current={isToday ? 'date' : undefined}
                >
                  {date.getDate()}
                </button>
                <div className="calendar-day-events">
                  {dateEvents.slice(0, 3).map((event) => renderEventButton(event, true))}
                  {dateEvents.length > 3 && <span className="calendar-more-events">+{dateEvents.length - 3} más</span>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {view === 'semana' && (
        <div className="calendar-week" aria-label={`Semana del ${title}`}>
          {weekDays.map((date) => {
            const dateEvents = eventsForDate(date)
            const isToday = toDateKey(date) === toDateKey(initialToday)
            return (
              <article className={`calendar-week-day${isToday ? ' is-today' : ''}`} key={toDateKey(date)}>
                <button type="button" className="calendar-week-day__heading" onClick={() => setActiveDate(date)}>
                  <span>{WEEKDAYS_SHORT[(date.getDay() + 6) % 7]}</span>
                  <strong>{date.getDate()}</strong>
                </button>
                <div className="calendar-week-day__events">
                  {dateEvents.length > 0
                    ? dateEvents.map((event) => renderEventButton(event))
                    : <span className="calendar-day-empty">Sin eventos</span>}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {view === 'dia' && (
        <div className="calendar-day-view">
          {visibleEvents.length > 0 ? (
            <div className="calendar-day-agenda">
              {visibleEvents
                .slice()
                .sort((a, b) => a.start.localeCompare(b.start))
                .map((event) => (
                  <article className="calendar-agenda-item" style={signalStyle(event.signal)} key={event.id}>
                    <div className="calendar-agenda-item__time">
                      <strong>{timeLabel(event)}</strong>
                      {timeLabel(event) !== 'Todo el día' && <span>{event.end}</span>}
                    </div>
                    <button type="button" onClick={() => setSelectedEvent(event)}>
                      <span className="calendar-agenda-item__category">
                        <SignalIcon signal={event.signal} />
                        {signalMeta(event.signal).group}
                      </span>
                      <strong>{event.title}</strong>
                      <span>{event.location}</span>
                    </button>
                  </article>
                ))}
            </div>
          ) : (
            <div className="calendar-empty" role="status">
              <span aria-hidden="true">📅</span>
              <h2>No hay eventos para esta fecha</h2>
              <p>Prueba con otro día o quita el filtro aplicado.</p>
            </div>
          )}
        </div>
      )}

      {view !== 'dia' && view !== 'semestre' && visibleEvents.length === 0 && (
        <div className="calendar-empty calendar-empty--inline" role="status">
          <span aria-hidden="true">📅</span>
          <div>
            <h2>No hay eventos en este periodo</h2>
            <p>Prueba con otra fecha o quita el filtro aplicado.</p>
          </div>
        </div>
      )}

      {selectedEvent && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setSelectedEvent(null)}>
          <div
            className="modal-card calendar-event-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-event-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="icon-button modal-close"
              aria-label="Cerrar detalles del evento"
              ref={closeEventButtonRef}
              onClick={() => setSelectedEvent(null)}
            >
              <Icon name="close" />
            </button>
            <span className="event-category-badge" style={signalStyle(selectedEvent.signal)}>
              <SignalIcon signal={selectedEvent.signal} />
              {signalMeta(selectedEvent.signal).group}
            </span>
            <h2 id="calendar-event-title">{selectedEvent.title}</h2>
            <dl className="event-details">
              <div><dt>Fecha</dt><dd>{formatLongDate(parseDateKey(selectedEvent.date)!)}</dd></div>
              <div><dt>Horario</dt><dd>{timeLabel(selectedEvent) === 'Todo el día' ? 'Todo el día' : `${selectedEvent.start} - ${selectedEvent.end}`}</dd></div>
              <div><dt>Lugar</dt><dd>{selectedEvent.location}</dd></div>
            </dl>
            <p>{selectedEvent.description}</p>
          </div>
        </div>
      )}
    </section>
  )
}
