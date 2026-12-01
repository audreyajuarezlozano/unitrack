import { useEffect, useMemo, useRef, useState } from 'react'
import type { UniversityEvent } from '../types'
import SignalIcon from './SignalIcon'

type CalendarView = 'mes' | 'semana' | 'dia'
type CalendarSignal = NonNullable<UniversityEvent['signal']>

const WEEKDAYS_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

const CATEGORY_META: Record<
  UniversityEvent['category'],
  { label: string; icon: 'circle' | 'diamond' | 'star' | 'triangle' | 'striped' }
> = {
  academico: { label: 'Académico', icon: 'circle' },
  tramite: { label: 'Trámite', icon: 'diamond' },
  comunidad: { label: 'Comunidad', icon: 'star' },
  receso: { label: 'Receso', icon: 'striped' },
}

const SIGNAL_META: Record<CalendarSignal, { label: string; icon: 'circle' | 'diamond' | 'triangle' | 'striped' | 'hexagon' }> = {
  'course-adjustment': { label: 'Ajuste en selección de cursos', icon: 'circle' },
  'semester-start': { label: 'Inicio del semestre', icon: 'circle' },
  'first-evaluation': { label: 'Primera evaluación parcial', icon: 'triangle' },
  'registration-payment': { label: 'Límite de pago de inscripción', icon: 'diamond' },
  'tuition-payment': { label: 'Límite de pago de colegiatura', icon: 'diamond' },
  holiday: { label: 'Asueto', icon: 'striped' },
  'service-social': { label: 'Pláticas de servicio social', icon: 'hexagon' },
  'second-evaluation': { label: 'Segunda evaluación parcial', icon: 'triangle' },
}

const addDays = (date: Date, amount: number) => {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

const addMonths = (date: Date, amount: number) => {
  const next = new Date(date.getFullYear(), date.getMonth() + amount, 1)
  return next
}

const startOfWeek = (date: Date) => {
  const next = new Date(date)
  const mondayOffset = (next.getDay() + 6) % 7
  next.setDate(next.getDate() - mondayOffset)
  next.setHours(0, 0, 0, 0)
  return next
}

const toDateKey = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const parseDateKey = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const parsed = new Date(year, month - 1, day)

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null
  }

  return parsed
}

const formatLongDate = (date: Date) =>
  new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)

const createDemoEvents = (today: Date): UniversityEvent[] => [
  {
    id: 'CAL-EVT-001',
    title: 'Ajuste en selección de cursos',
    date: toDateKey(addDays(today, -2)),
    start: '09:00',
    end: '13:00',
    category: 'tramite',
    signal: 'course-adjustment',
    location: 'Servicios Escolares',
    description: 'Periodo para ajustar la selección de cursos.',
  },
  {
    id: 'CAL-EVT-002',
    title: 'Inicio del semestre',
    date: toDateKey(today),
    start: '10:00',
    end: '11:30',
    category: 'academico',
    signal: 'semester-start',
    location: 'Aula B-204',
    description: 'Inicio del periodo académico agosto–diciembre.',
  },
  {
    id: 'CAL-EVT-003',
    title: 'Pláticas de servicio social',
    date: toDateKey(today),
    start: '16:00',
    end: '19:00',
    category: 'comunidad',
    signal: 'service-social',
    location: 'Explanada central',
    description: 'Sesiones informativas sobre servicio social.',
  },
  {
    id: 'CAL-EVT-004',
    title: 'Periodo para primera evaluación parcial',
    date: toDateKey(addDays(today, 2)),
    start: '08:00',
    end: '09:00',
    category: 'academico',
    signal: 'first-evaluation',
    location: 'Plataforma institucional',
    description: 'Periodo establecido para la primera evaluación parcial.',
  },
  {
    id: 'CAL-EVT-005',
    title: 'Fecha límite de pago de inscripción',
    date: toDateKey(addDays(today, 5)),
    start: '17:00',
    end: '20:00',
    category: 'tramite',
    signal: 'registration-payment',
    location: 'Caja universitaria',
    description: 'Fecha límite para cubrir el pago de inscripción.',
  },
  {
    id: 'CAL-EVT-006',
    title: 'Asueto',
    date: toDateKey(addDays(today, 10)),
    start: '00:00',
    end: '23:59',
    category: 'receso',
    signal: 'holiday',
    location: 'Campus',
    description: 'Suspensión de actividades académicas.',
  },
]

export default function Calendar() {
  const initialToday = useMemo(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
  }, [])
  const events = useMemo(() => createDemoEvents(initialToday), [initialToday])
  const [view, setView] = useState<CalendarView>('mes')
  const [activeDate, setActiveDate] = useState(initialToday)
  const [filterOpen, setFilterOpen] = useState(false)
  const [filterText, setFilterText] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [filterError, setFilterError] = useState('')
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

  const visibleEvents = useMemo(() => {
    if (filterDate) return events.filter((event) => event.date === filterDate)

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
  }, [activeDate, events, filterDate, view])

  const title = useMemo(() => {
    if (view === 'mes') {
      return new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' }).format(activeDate)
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

  const clearFilter = () => {
    setFilterText('')
    setFilterDate('')
    setFilterError('')
  }

  const movePeriod = (direction: -1 | 1) => {
    clearFilter()
    setActiveDate((current) => {
      if (view === 'mes') return addMonths(current, direction)
      if (view === 'semana') return addDays(current, direction * 7)
      return addDays(current, direction)
    })
  }

  const goToToday = () => {
    clearFilter()
    setActiveDate(initialToday)
  }

  const applyFilter = (value = filterText) => {
    const normalized = value.trim()
    const parsed = parseDateKey(normalized)
    if (!parsed) {
      setFilterError('Escribe una fecha válida con el formato AAAA-MM-DD.')
      return
    }
    setFilterText(normalized)
    setFilterDate(normalized)
    setFilterError('')
    setActiveDate(parsed)
  }

  const chooseDate = (value: string) => {
    setFilterText(value)
    if (value) applyFilter(value)
    else clearFilter()
  }

  const renderEventButton = (event: UniversityEvent, compact = false) => {
    const category = CATEGORY_META[event.category]
    const signal = SIGNAL_META[event.signal ?? 'course-adjustment']
    return (
      <button
        className={`calendar-event calendar-event--${event.category} calendar-event--${event.signal ?? 'course-adjustment'}${compact ? ' calendar-event--compact' : ''}`}
        key={event.id}
        type="button"
        onClick={() => setSelectedEvent(event)}
        aria-label={`${event.title}, ${event.start} a ${event.end}`}
      >
        <SignalIcon name={signal.icon} />
        <span className="calendar-event__time">{event.start}</span>
        <span className="calendar-event__title">{event.title}</span>
      </button>
    )
  }

  return (
    <section className="calendar-page" aria-labelledby="calendar-title">
      <header className="calendar-header">
        <div className="calendar-header__primary">
          <label className="calendar-view-select">
            <span className="sr-only">Vista del calendario</span>
            <select value={view} onChange={(event) => setView(event.target.value as CalendarView)}>
              <option value="mes">Mes</option>
              <option value="semana">Semana</option>
              <option value="dia">Día</option>
            </select>
          </label>

          <div className="calendar-period-nav" aria-label="Navegar por periodos">
            <button type="button" className="icon-button" onClick={() => movePeriod(-1)} aria-label="Periodo anterior">
              ‹
            </button>
            <button type="button" className="button button--quiet" onClick={goToToday}>
              Hoy
            </button>
            <button type="button" className="icon-button" onClick={() => movePeriod(1)} aria-label="Periodo siguiente">
              ›
            </button>
          </div>
        </div>

        <h1 id="calendar-title" className="calendar-title">{title}</h1>

        <div className="calendar-filter-wrap">
          <button
            type="button"
            className={`icon-button calendar-filter-trigger${filterDate ? ' is-active' : ''}`}
            aria-label="Filtrar calendario por fecha"
            aria-expanded={filterOpen}
            aria-controls="calendar-filter"
            onClick={() => setFilterOpen((current) => !current)}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M4 5h16l-6.3 7.1v5.4l-3.4 1.7v-7.1L4 5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
          </button>

          {filterOpen && (
            <div className="calendar-filter" id="calendar-filter">
              <h2>Ir a una fecha</h2>
              <label htmlFor="calendar-filter-text">Fecha (AAAA-MM-DD)</label>
              <div className="calendar-filter__row">
                <input
                  id="calendar-filter-text"
                  type="text"
                  inputMode="numeric"
                  placeholder="2026-11-11"
                  value={filterText}
                  aria-describedby={filterError ? 'calendar-filter-error' : undefined}
                  aria-invalid={Boolean(filterError)}
                  onChange={(event) => {
                    setFilterText(event.target.value)
                    setFilterError('')
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') applyFilter()
                  }}
                />
                <button type="button" className="button button--primary" onClick={() => applyFilter()}>
                  Aplicar
                </button>
              </div>
              <label htmlFor="calendar-filter-picker">O elige en el selector</label>
              <input
                id="calendar-filter-picker"
                type="date"
                value={filterText}
                onChange={(event) => chooseDate(event.target.value)}
              />
              {filterError && <p className="field-error" id="calendar-filter-error" role="alert">{filterError}</p>}
              {filterDate && (
                <button type="button" className="text-button" onClick={clearFilter}>
                  Quitar filtro
                </button>
              )}
            </div>
          )}
        </div>
      </header>


      <div className="calendar-legend" aria-label="Categorías del calendario">
        {[...new Set(events.map((event) => event.signal).filter((signal): signal is CalendarSignal => Boolean(signal)))].map((signal) => (
          <span className={`calendar-legend__item calendar-legend__item--${signal}`} key={signal}>
            <SignalIcon name={SIGNAL_META[signal].icon} />
            {SIGNAL_META[signal].label}
          </span>
        ))}
      </div>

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
                  <article className={`calendar-agenda-item calendar-agenda-item--${event.signal ?? 'course-adjustment'}`} key={event.id}>
                    <div className="calendar-agenda-item__time">
                      <strong>{event.start}</strong>
                      <span>{event.end}</span>
                    </div>
                    <button type="button" onClick={() => setSelectedEvent(event)}>
                      <span className="calendar-agenda-item__category">
                        <SignalIcon name={SIGNAL_META[event.signal ?? 'course-adjustment'].icon} />
                        {SIGNAL_META[event.signal ?? 'course-adjustment'].label}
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

      {view !== 'dia' && visibleEvents.length === 0 && (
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
            className="modal calendar-event-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-event-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              aria-label="Cerrar detalles del evento"
              ref={closeEventButtonRef}
              onClick={() => setSelectedEvent(null)}
            >
              ×
            </button>
            <span className={`event-category-badge event-category-badge--${selectedEvent.signal ?? 'course-adjustment'}`}>
              <SignalIcon name={SIGNAL_META[selectedEvent.signal ?? 'course-adjustment'].icon} />
              {SIGNAL_META[selectedEvent.signal ?? 'course-adjustment'].label}
            </span>
            <h2 id="calendar-event-title">{selectedEvent.title}</h2>
            <dl className="event-details">
              <div><dt>Fecha</dt><dd>{formatLongDate(parseDateKey(selectedEvent.date)!)}</dd></div>
              <div><dt>Horario</dt><dd>{selectedEvent.start} - {selectedEvent.end}</dd></div>
              <div><dt>Lugar</dt><dd>{selectedEvent.location}</dd></div>
            </dl>
            <p>{selectedEvent.description}</p>
          </div>
        </div>
      )}
    </section>
  )
}
