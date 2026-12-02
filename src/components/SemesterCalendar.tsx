import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { groupRanges } from '../calendar/filters'
import { NEXT_PERIOD, SEMESTER_MONTHS } from '../calendar/official2026'
import { inkOn, SIGNAL_GROUPS, SIGNAL_ORDER, SIGNALS } from '../calendar/signals'
import type { SignalId } from '../calendar/signals'
import { formatLongDate, parseDateKey, toDateKey } from '../lib/dates'
import type { UniversityEvent } from '../types'
import SignalIcon from './SignalIcon'

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const SHORT = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' })

const colorVars = (signal: SignalId) => ({ '--signal': SIGNALS[signal].color, '--signal-text': inkOn(SIGNALS[signal].color) }) as CSSProperties
const isSolid = (signal: SignalId) => SIGNALS[signal].shape.endsWith('solid') || ['diamond', 'triangle', 'star'].includes(SIGNALS[signal].shape)

const rangeLabel = (from: string, to: string) => {
  const start = SHORT.format(parseDateKey(from)!)
  return from === to ? start : `${start} – ${SHORT.format(parseDateKey(to)!)}`
}

interface SemesterCalendarProps {
  events: UniversityEvent[]
  today: Date
  /** Tipos de evento a resaltar (filtro activo); null = sin filtro. */
  highlight: Set<string> | null
  selected: string | null
  onSelect: (date: string | null) => void
}

/** Los cinco meses del semestre en una sola pantalla, con la señalética a un lado, como el calendario impreso. */
export default function SemesterCalendar({ events, today, highlight, selected, onSelect }: SemesterCalendarProps) {
  const byDate = useMemo(() => {
    const map = new Map<string, SignalId[]>()
    for (const event of events) {
      const list = map.get(event.date) ?? []
      list.push(event.signal as SignalId)
      map.set(event.date, list)
    }
    for (const list of map.values()) list.sort((a, b) => SIGNAL_ORDER.indexOf(a) - SIGNAL_ORDER.indexOf(b))
    return map
  }, [events])

  const used = useMemo(() => new Set(events.filter((event) => event.date >= '2026-08-01' && event.date <= '2026-12-31').map((event) => event.signal)), [events])
  const todayKey = toDateKey(today)
  const matches = (signal: SignalId) => !highlight || highlight.has(signal)

  /** Panel junto a diciembre: el día elegido, las fechas del filtro o lo que viene. */
  const panel = useMemo(() => {
    if (selected) {
      const signals = byDate.get(selected) ?? []
      return { title: formatLongDate(parseDateKey(selected)!), rows: signals.map((signal) => ({ signal, text: SIGNALS[signal].label })), empty: 'Sin eventos este día.' }
    }
    if (highlight) {
      const rows = SIGNAL_ORDER.filter((signal) => highlight.has(signal)).flatMap((signal) => {
        const dates = events.filter((event) => event.signal === signal).map((event) => event.date)
        return groupRanges(dates).map((range) => ({ signal, text: `${rangeLabel(range.from, range.to)} · ${SIGNALS[signal].label}`, sort: range.from }))
      }).sort((a, b) => a.sort.localeCompare(b.sort))
      return { title: 'Fechas del filtro', rows, empty: 'No hay fechas de este tipo en el calendario.' }
    }
    const upcoming = [...byDate.entries()].filter(([date]) => date >= todayKey).sort(([a], [b]) => a.localeCompare(b)).slice(0, 6)
    return { title: 'Próximas fechas', rows: upcoming.map(([date, signals]) => ({ signal: signals[0], text: `${rangeLabel(date, date)} · ${SIGNALS[signals[0]].label}` })), empty: 'No quedan fechas en este periodo.' }
  }, [selected, highlight, byDate, events, todayKey])

  return (
    <div className="semester-view">
      <aside className="semester-legend" aria-label="Señalética">
        <div className="semester-legend__columns">
          {SIGNAL_GROUPS.map((group) => {
            const items = SIGNAL_ORDER.filter((signal) => SIGNALS[signal].group === group && used.has(signal))
            if (!items.length) return null
            return (
              <section key={group}>
                <h3>{group}</h3>
                <ul>
                  {items.map((signal) => (
                    <li key={signal} style={colorVars(signal)} className={matches(signal) ? '' : 'is-dim'}><SignalIcon signal={signal} size={14} />{SIGNALS[signal].label}</li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
        <div className="next-period">
          <strong>{NEXT_PERIOD.title}</strong>
          <dl>{NEXT_PERIOD.items.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
        </div>
      </aside>

      <div className="semester-months">
        {SEMESTER_MONTHS.map(({ year, month }) => {
          const first = new Date(year, month, 1)
          const offset = (first.getDay() + 6) % 7
          const count = new Date(year, month + 1, 0).getDate()
          const name = new Intl.DateTimeFormat('es-MX', { month: 'long' }).format(first)
          return (
            <section className="month-card" key={month} aria-label={`${name} ${year}`}>
              <h2 className="band">{name}</h2>
              <div className="month-card__body">
              <div className="month-card__grid" role="grid">
                {WEEKDAYS.map((weekday, index) => <span className="month-card__weekday" role="columnheader" key={index}>{weekday}</span>)}
                {Array.from({ length: offset }, (_, index) => <span key={`blank-${index}`} />)}
                {Array.from({ length: count }, (_, index) => {
                  const day = index + 1
                  const key = toDateKey(new Date(year, month, day))
                  const signals = byDate.get(key) ?? []
                  const shown = highlight ? signals.filter(matches) : signals
                  const main = shown[0]
                  const extra = shown.slice(1, 4)
                  return (
                    <button
                      type="button"
                      key={key}
                      role="gridcell"
                      className={`month-day${main ? ' has-event' : ''}${key === todayKey ? ' is-today' : ''}${key === selected ? ' is-selected' : ''}${highlight && !main ? ' is-dim' : ''}`}
                      style={main ? colorVars(main) : undefined}
                      title={signals.length ? signals.map((signal) => SIGNALS[signal].label).join('\n') : undefined}
                      aria-label={`${formatLongDate(new Date(year, month, day))}${signals.length ? `: ${signals.map((signal) => SIGNALS[signal].label).join(', ')}` : ''}`}
                      aria-pressed={key === selected}
                      onClick={() => onSelect(key === selected ? null : key)}
                    >
                      {main && <span className={`month-day__shape${isSolid(main) ? ' is-solid' : ''}`}><SignalIcon signal={main} size={30} /></span>}
                      <span className="month-day__number">{day}</span>
                      {extra.length > 0 && <span className="month-day__extra">{extra.map((signal) => <i key={signal} style={{ background: SIGNALS[signal].color }} />)}</span>}
                    </button>
                  )
                })}
              </div>
              </div>
            </section>
          )
        })}

        <section className="semester-panel" aria-live="polite">
          <h2 className="band">{panel.title}</h2>
          <div className="semester-panel__body">{panel.rows.length ? (
            <ul>{panel.rows.map((row, index) => <li key={index} style={colorVars(row.signal)}><SignalIcon signal={row.signal} size={16} />{row.text}</li>)}</ul>
          ) : <p>{panel.empty}</p>}</div>
        </section>
      </div>
    </div>
  )
}
