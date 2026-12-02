import { useEffect, useState } from 'react'
import type { DragEvent } from 'react'
import { BLOCK_LABELS, canPlaceIn, courseKind, englishCount, ENGLISH_REQUIRED, hasEnglishVersion, KIND_LABELS, KINDS_BY_BLOCK, canSetStatus, displayName, dependentsOf, ELECTIVE_CATALOG, formatCredits, MAX_SEMESTER, prerequisitesOf, STATUS_LABELS, unmetPrerequisites } from '../plan'
import type { Block, Course, CourseStatus, ElectiveKind } from '../types'
import type { CourseKind } from '../plan'
import Icon from './Icon'

export interface PlanningProps {
  courses: Course[]
  onCoursesChange: (courses: Course[]) => void
  onViewProgress: () => void
  onSave: () => void
  onRevert: () => void
  isDirty: boolean
  hasSaved: boolean
  saving: boolean
  reverting: boolean
}

type Filter = 'todas' | Block
type View = 'detalle' | 'completa'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'profesional', label: BLOCK_LABELS.profesional },
  { id: 'interdisciplinario', label: BLOCK_LABELS.interdisciplinario },
  { id: 'anahuac', label: BLOCK_LABELS.anahuac },
]

const ELECTIVE_TAGS: Record<ElectiveKind, string> = {
  minor: 'Minor',
  taller: 'Taller',
  interdisciplinaria: 'Electiva interdisciplinaria',
  anahuac: 'Electiva Anáhuac',
}

const STATUSES: CourseStatus[] = ['pendiente', 'en-curso', 'cursada']
const SEMESTERS = Array.from({ length: MAX_SEMESTER }, (_, index) => index + 1)

export function Planning({ courses, onCoursesChange, onViewProgress, onSave, onRevert, isDirty, hasSaved, saving, reverting }: PlanningProps) {
  const [view, setView] = useState<View>('detalle')
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('todas')
  const [kind, setKind] = useState<'todas' | CourseKind>('todas')
  const [hideDone, setHideDone] = useState(false)
  const [notice, setNotice] = useState('')
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dropSemester, setDropSemester] = useState<number | null>(null)

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  const update = (id: string, patch: Partial<Course>) => onCoursesChange(courses.map((course) => (course.id === id ? { ...course, ...patch } : course)))

  const moveTo = (course: Course, semester: number) => {
    if (semester === course.plannedSemester) return
    const verdict = canPlaceIn(course, semester, courses)
    if (!verdict.ok) {
      setNotice(`${displayName(course)}: ${verdict.reason}`)
      return
    }
    setNotice('')
    update(course.id, { plannedSemester: semester })
  }

  const changeStatus = (course: Course, status: CourseStatus) => {
    if (status === course.status) return
    const verdict = canSetStatus(course, status, courses)
    if (!verdict.ok) {
      setNotice(`${displayName(course)}: ${verdict.reason}`)
      return
    }
    setNotice('')
    update(course.id, { status })
  }

  const isVisible = (course: Course) => (filter === 'todas' || course.block === filter) && (kind === 'todas' || courseKind(course) === kind) && !(hideDone && course.status === 'cursada')
  const english = englishCount(courses)
  const chooseFilter = (next: Filter) => { setFilter(next); setKind('todas') }

  const onDragStart = (event: DragEvent, course: Course) => {
    event.dataTransfer.setData('text/plain', course.id)
    event.dataTransfer.effectAllowed = 'move'
    setDraggingId(course.id)
  }
  const endDrag = () => {
    setDraggingId(null)
    setDropSemester(null)
  }
  const onDrop = (event: DragEvent, semester: number) => {
    event.preventDefault()
    const course = courses.find((item) => item.id === (event.dataTransfer.getData('text/plain') || draggingId))
    endDrag()
    if (course) moveTo(course, semester)
  }

  if (courses.length === 0) {
    return (
      <section className="empty-state" aria-labelledby="plan-empty-title">
        <span className="empty-state__icon" aria-hidden="true">◇</span>
        <h2 id="plan-empty-title">No hay un plan disponible</h2>
        <p>No hay un plan disponible para esta carrera.</p>
      </section>
    )
  }

  return (
    <section className="planning" aria-labelledby="planning-title">
      <header className="page-heading planning__heading">
        <div>
          <p className="eyebrow">Planeación académica</p>
          <h1 id="planning-title">Diseña tu siguiente etapa</h1>
        </div>
        <div className="heading-actions">
          <button className="button button--secondary" type="button" onClick={onViewProgress}>Ver progreso</button>
        </div>
      </header>

      <div className="planning-toolbar" data-tutorial="planning-view-toggle">
        <fieldset className="segmented-control">
          <legend className="sr-only">Nivel de detalle</legend>
          <button className={view === 'detalle' ? 'is-active' : ''} type="button" aria-pressed={view === 'detalle'} onClick={() => setView('detalle')}>Detalle</button>
          <button className={view === 'completa' ? 'is-active' : ''} type="button" aria-pressed={view === 'completa'} onClick={() => setView('completa')}>Vista completa</button>
        </fieldset>
        <fieldset className="segmented-control">
          <legend className="sr-only">Mostrar materias de</legend>
          {FILTERS.map((item) => (
            <button key={item.id} className={filter === item.id ? 'is-active' : ''} type="button" aria-pressed={filter === item.id} onClick={() => chooseFilter(item.id)}>{item.label}</button>
          ))}
        </fieldset>
        {filter !== 'todas' && (
          <fieldset className="segmented-control">
            <legend className="sr-only">Tipo de materia</legend>
            <button className={kind === 'todas' ? 'is-active' : ''} type="button" aria-pressed={kind === 'todas'} onClick={() => setKind('todas')}>Todos los tipos</button>
            {KINDS_BY_BLOCK[filter].map((item) => (
              <button key={item} className={kind === item ? 'is-active' : ''} type="button" aria-pressed={kind === item} onClick={() => setKind(item)}>{KIND_LABELS[item]}</button>
            ))}
          </fieldset>
        )}
        <span className={`english-counter${english >= ENGLISH_REQUIRED ? ' is-complete' : ''}`} title="Cada alumno debe cursar 5 materias en inglés. Marca «Cursar en inglés» en las materias que tengan esa versión.">
          <Icon name={english >= ENGLISH_REQUIRED ? 'check' : 'info'} size={16} />En inglés <strong>{english} de {ENGLISH_REQUIRED}</strong>
        </span>
        <label className="check-row"><input type="checkbox" checked={hideDone} onChange={(event) => setHideDone(event.target.checked)} /><span>Ocultar cursadas</span></label>
      </div>

      {notice && (
        <div className="alert alert--error planning-notice" role="alert">
          <Icon name="alert" size={20} /><span>{notice}</span>
        </div>
      )}

      <div className={`semester-board${view === 'completa' ? ' semester-board--overview' : ''}`} data-tutorial="course-planner">
        {SEMESTERS.map((semester) => {
          const inSemester = courses.filter((course) => course.plannedSemester === semester)
          const shown = inSemester.filter(isVisible)
          const credits = inSemester.reduce((sum, course) => sum + course.credits, 0)
          return (
            <section
              className={`semester-column${dropSemester === semester ? ' is-drop-target' : ''}`}
              key={semester}
              aria-labelledby={`semester-${semester}`}
              onDragOver={(event) => { if (draggingId) { event.preventDefault(); setDropSemester(semester) } }}
              onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropSemester(null) }}
              onDrop={(event) => onDrop(event, semester)}
            >
              <header className="semester-column__header">
                <h2 id={`semester-${semester}`}>Semestre {semester}</h2>
                <span>{formatCredits(credits)} cr.</span>
              </header>
              <div className="course-list">
                {shown.map((course) => {
                  const requirements = prerequisitesOf(course, courses)
                  const unmet = unmetPrerequisites(course, courses)
                  const previous = canPlaceIn(course, semester - 1, courses)
                  const next = canPlaceIn(course, semester + 1, courses)
                  if (view === 'completa') {
                    const related = hoverId && (hoverId === course.id || prerequisitesOf(course, courses).some((item) => item.id === hoverId) || dependentsOf(course, courses).some((item) => item.id === hoverId))
                    return (
                      <article
                        className={`mini-card mini-card--${course.block} mini-card--${course.status}${related ? ' is-related' : ''}${hoverId && !related ? ' is-dim' : ''}${draggingId === course.id ? ' is-dragging' : ''}`}
                        key={course.id}
                        draggable
                        title={`${displayName(course)}${course.english ? ' (en inglés)' : ''} · ${formatCredits(course.credits)} cr. · ${STATUS_LABELS[course.status]}${requirements.length ? ` · Requiere: ${requirements.map(displayName).join(', ')}` : ''}`}
                        onMouseEnter={() => setHoverId(course.id)}
                        onMouseLeave={() => setHoverId(null)}
                        onDragStart={(event) => onDragStart(event, course)}
                        onDragEnd={endDrag}
                      >
                        <span className="mini-card__name">{displayName(course)}{course.english && hasEnglishVersion(course) ? ' · EN' : ''}</span>
                        <span className="mini-card__credits">{formatCredits(course.credits)}</span>
                      </article>
                    )
                  }
                  return (
                    <article
                      className={`course-card course-card--${course.block}${course.elective ? ' course-card--elective' : ''}${course.status === 'cursada' ? ' is-done' : ''}${draggingId === course.id ? ' is-dragging' : ''}`}
                      key={course.id}
                      draggable
                      onDragStart={(event) => onDragStart(event, course)}
                      onDragEnd={endDrag}
                    >
                      <header className="course-card__top">
                        <span className="course-tag">{course.elective ? ELECTIVE_TAGS[course.elective] : BLOCK_LABELS[course.block]}</span>
                        <span className="course-card__credits">{formatCredits(course.credits)}</span>
                      </header>

                      {course.elective ? (
                        <ElectivePicker course={course} onChange={(choice) => update(course.id, { choice, english: false })} />
                      ) : (
                        <h3>{course.name}</h3>
                      )}
                      {hasEnglishVersion(course) && (
                        <label className="check-row course-card__english">
                          <input type="checkbox" checked={Boolean(course.english)} onChange={(event) => update(course.id, { english: event.target.checked })} />
                          <span>Cursar en inglés</span>
                        </label>
                      )}
                      {course.elective === 'minor' && (
                        <label className="course-card__credit-edit">
                          <span>Créditos de esta materia</span>
                          <input type="number" min={0} max={30} step={0.5} inputMode="decimal" value={course.credits} onChange={(event) => { const value = Number(event.target.value); if (Number.isFinite(value) && value >= 0 && value <= 30) update(course.id, { credits: value }) }} />
                        </label>
                      )}
                      {course.leRoute && <span className="course-card__route">Ruta Liderazgo-Emprendimiento</span>}

                      {requirements.length > 0 && (
                        <p className={`course-card__requires${unmet.length ? ' is-unmet' : ''}`}>
                          <Icon name={unmet.length ? 'alert' : 'check'} size={14} />
                          <span>Requiere: {requirements.map(displayName).join(', ')}</span>
                        </p>
                      )}

                      <div className="status-switch" role="group" aria-label={`Estado de ${displayName(course)}`}>
                        {STATUSES.map((status) => {
                          const verdict = canSetStatus(course, status, courses)
                          const active = course.status === status
                          return (
                            <button
                              key={status}
                              type="button"
                              className={`status-switch__option status-switch__option--${status}${active ? ' is-active' : ''}`}
                              aria-pressed={active}
                              aria-disabled={!active && !verdict.ok}
                              title={!active && !verdict.ok ? verdict.reason : undefined}
                              onClick={() => changeStatus(course, status)}
                            >
                              {STATUS_LABELS[status]}
                            </button>
                          )
                        })}
                      </div>

                      <div className="course-card__move">
                        <button type="button" className="icon-button" aria-label={`Mover a semestre ${semester - 1}`} aria-disabled={!previous.ok} title={previous.ok ? `Semestre ${semester - 1}` : previous.reason} onClick={() => moveTo(course, semester - 1)}><Icon name="chevron-left" size={16} /></button>
                        <span>Mover</span>
                        <button type="button" className="icon-button" aria-label={`Mover a semestre ${semester + 1}`} aria-disabled={!next.ok} title={next.ok ? `Semestre ${semester + 1}` : next.reason} onClick={() => moveTo(course, semester + 1)}><Icon name="chevron-right" size={16} /></button>
                      </div>
                    </article>
                  )
                })}
                {shown.length === 0 && <p className="semester-column__empty">Sin materias</p>}
              </div>
            </section>
          )
        })}
      </div>

      <div className="planning-actions" data-tutorial="planning-actions">
        <button className="button button--secondary" type="button" disabled={!hasSaved || !isDirty || saving || reverting} onClick={onRevert}>
          {reverting ? <><span className="spinner" aria-hidden="true" /> Restaurando…</> : 'Revertir'}
        </button>
        <button className="button button--primary" type="button" disabled={!isDirty || saving || reverting} onClick={onSave}>
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </section>
  )
}

function ElectivePicker({ course, onChange }: { course: Course; onChange: (choice: string) => void }) {
  const kind = course.elective as ElectiveKind
  const options = ELECTIVE_CATALOG[kind]
  const label = `Materia elegida para ${ELECTIVE_TAGS[kind]}`
  if (options.length === 0) {
    return <input className="course-card__choice" value={course.choice ?? ''} placeholder="Escribe la materia" aria-label={label} onChange={(event) => onChange(event.target.value)} />
  }
  const current = course.choice ?? ''
  return (
    <select className="course-card__choice" value={current} aria-label={label} onChange={(event) => onChange(event.target.value)}>
      <option value="">Elegir materia…</option>
      {current && !options.includes(current) && <option value={current}>{current}</option>}
      {options.map((name) => <option value={name} key={name}>{name}</option>)}
    </select>
  )
}

export default Planning
