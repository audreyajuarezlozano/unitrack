import { useEffect, useId, useRef, useState } from 'react'
import { findFilter, searchFilters } from '../calendar/filters'
import Icon from './Icon'

interface CalendarFilterProps {
  value: string
  onChange: (key: string) => void
  /** Fecha elegida en el selector (AAAA-MM-DD). */
  onJumpToDate: (date: string) => void
}

/** Un solo menú: escribe para buscar el tipo de fecha (pagos, vacaciones, trámites…) o elígelo de la lista. */
export default function CalendarFilter({ value, onChange, onJumpToDate }: CalendarFilterProps) {
  const [open, setOpen] = useState(false)
  const [listOpen, setListOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlight, setHighlight] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const active = findFilter(value)
  const options = searchFilters(query)

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => { if (!wrapRef.current?.contains(event.target as Node)) { setOpen(false); setListOpen(false) } }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); setListOpen(false) } }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', escape) }
  }, [open])

  const choose = (key: string) => {
    onChange(key)
    setQuery('')
    setListOpen(false)
    setOpen(false)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setListOpen(true); setHighlight((current) => Math.min(options.length - 1, current + 1)) }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setHighlight((current) => Math.max(0, current - 1)) }
    else if (event.key === 'Enter' && listOpen && options[highlight]) { event.preventDefault(); choose(options[highlight].key) }
  }

  return (
    <div className="calendar-filter-wrap" ref={wrapRef}>
      <button type="button" className={`button button--secondary calendar-filter-trigger${active ? ' is-active' : ''}`} aria-expanded={open} aria-controls="calendar-filter" onClick={() => setOpen((current) => !current)}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 5h16l-6.3 7.1v5.4l-3.4 1.7v-7.1L4 5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
        <span>{active ? active.label : 'Filtrar'}</span>
      </button>
      {active && (
        <button type="button" className="icon-button calendar-filter-clear" aria-label="Quitar filtro" onClick={() => onChange('')}><Icon name="close" size={16} /></button>
      )}

      {open && (
        <div className="calendar-filter" id="calendar-filter">
          <div className="calendar-filter__combo">
          <label className="field">
            <span>Tipo de fecha</span>
            <input
              type="text"
              role="combobox"
              aria-expanded={listOpen}
              aria-controls={listId}
              aria-autocomplete="list"
              placeholder="Busca: pagos, vacaciones, bajas…"
              value={query}
              autoFocus
              onFocus={() => setListOpen(true)}
              onChange={(event) => { setQuery(event.target.value); setListOpen(true); setHighlight(0) }}
              onKeyDown={onKeyDown}
            />
          </label>
          {listOpen && (
            <ul className="calendar-filter__list" id={listId} role="listbox">
              {options.length === 0 && <li className="calendar-filter__empty">No hay coincidencias.</li>}
              {options.map((option, index) => (
                <li key={option.key} role="option" aria-selected={option.key === value} className={`${index === highlight ? 'is-highlighted' : ''}${option.kind === 'grupo' ? ' is-group' : ''}`} onMouseEnter={() => setHighlight(index)} onMouseDown={(event) => { event.preventDefault(); choose(option.key) }}>
                  {option.label}
                  {option.kind === 'grupo' && <small>Varios tipos</small>}
                </li>
              ))}
            </ul>
          )}
          </div>
          <label className="field">
            <span>Ir a una fecha</span>
            <input type="date" onChange={(event) => { if (event.target.value) { onJumpToDate(event.target.value); setOpen(false) } }} />
          </label>
        </div>
      )}
    </div>
  )
}
