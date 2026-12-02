import { useEffect, useState } from 'react'
import type { CSSProperties, DragEvent } from 'react'
import { BLOCK_LABELS, canPlaceIn, courseCode, courseKind, isSummer, loadLimit, periodLabel, periodShortLabel, planPeriods, semesterCount, summerAfter, englishCount, ENGLISH_REQUIRED, hasEnglishVersion, KIND_LABELS, KINDS_BY_BLOCK, canSetStatus, displayName, dependentsOf, ELECTIVE_CATALOG, formatCredits, MAX_SEMESTER, MIN_SEMESTERS, prerequisitesOf, STATUS_LABELS, unmetPrerequisites } from '../plan'
import type { Block, Course, CourseStatus, ElectiveKind } from '../types'
import type { CourseKind } from '../plan'
import Icon from './Icon'

export interface PlanningProps {
  showCodes: boolean
  onShowCodesChange: (show: boolean) => void
  /** Veranos agregados (N + 0.5 = verano después del semestre N). */
  summers: number[]
  onSummersChange: (summers: number[]) => void
  /** Semestres que el alumno agregó al plan (guardados aparte, aunque estén vacíos). */
  minSemesters: number
  onMinSemestersChange: (length: number) => void
  courses: Course[]
  onCoursesChange: (courses: Course[]) => void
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

export function Planning({ showCodes, onShowCodesChange, summers, onSummersChange, minSemesters, onMinSemestersChange, courses, onCoursesChange, onSave, onRevert, isDirty, hasSaved, saving, reverting }: PlanningProps) {
  const [view, setView] = useState<View>('detalle')
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('todas')
  const [kind, setKind] = useState<'todas' | CourseKind>('todas')
  const [hideDone, setHideDone] = useState(false)
  const [notice, setNotice] = useState('')
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dropSemester, setDropSemester] = useState<number | null>(null)
  const [over, setOver] = useState<{ id: string; after: boolean } | null>(null)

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
  const count = Math.max(semesterCount(courses), minSemesters)
  const periods = planPeriods(courses, summers, minSemesters)
  const lastIsEmpty = !courses.some((course) => Math.floor(course.plannedSemester) === count) && !summers.includes(summerAfter(count))
  const availableSummers = Array.from({ length: count }, (_, index) => summerAfter(index + 1)).filter((period) => !periods.includes(period))
  const chooseFilter = (next: Filter) => { setFilter(next); setKind('todas') }

  const onDragStart = (event: DragEvent, course: Course) => {
    event.dataTransfer.setData('text/plain', course.id)
    event.dataTransfer.effectAllowed = 'move'
    setDraggingId(course.id)
  }
  const endDrag = () => {
    setDraggingId(null)
    setDropSemester(null)
    setOver(null)
  }

  /** Coloca una materia en un semestre y en una posición: justo antes de `beforeId`, o al final si no hay. */
  const reorder = (id: string, semester: number, beforeId: string | null) => {
    const course = courses.find((item) => item.id === id)
    if (!course) return
    if (course.plannedSemester !== semester) {
      const verdict = canPlaceIn(course, semester, courses)
      if (!verdict.ok) {
        setNotice(`${displayName(course)}: ${verdict.reason}`)
        return
      }
    }
    setNotice('')
    const rest = courses.filter((item) => item.id !== id)
    const moved = { ...course, plannedSemester: semester }
    let index = beforeId ? rest.findIndex((item) => item.id === beforeId) : -1
    if (index < 0) {
      const last = rest.reduce((found, item, position) => (item.plannedSemester === semester ? position : found), -1)
      index = last < 0 ? rest.length : last + 1
    }
    rest.splice(index, 0, moved)
    onCoursesChange(rest)
  }

  /** Sube o baja una materia dentro de su semestre, intercambiándola con la vecina que se ve en pantalla. */
  const moveVertical = (course: Course, direction: -1 | 1, visible: Course[]) => {
    const neighbor = visible[visible.findIndex((item) => item.id === course.id) + direction]
    if (!neighbor) return
    const next = [...courses]
    const a = next.findIndex((item) => item.id === course.id)
    const b = next.findIndex((item) => item.id === neighbor.id)
    ;[next[a], next[b]] = [next[b], next[a]]
    onCoursesChange(next)
  }

  /** Arrastrar sobre otra materia: la línea naranja marca si se coloca antes o después. */
  const cardDrag = (target: Course) => ({
    onDragOver: (event: DragEvent) => {
      if (!draggingId || draggingId === target.id) return
      event.preventDefault()
      event.stopPropagation()
      const box = event.currentTarget.getBoundingClientRect()
      setOver({ id: target.id, after: event.clientY > box.top + box.height / 2 })
      setDropSemester(target.plannedSemester)
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault()
      event.stopPropagation()
      const id = event.dataTransfer.getData('text/plain') || draggingId
      const after = over?.id === target.id && over.after
      endDrag()
      if (!id || id === target.id) return
      let beforeId: string | null = target.id
      if (after) {
        const position = courses.findIndex((item) => item.id === target.id)
        beforeId = courses.find((item, index) => index > position && item.plannedSemester === target.plannedSemester && item.id !== id)?.id ?? null
      }
      reorder(id, target.plannedSemester, beforeId)
    },
  })
  const dropClass = (course: Course) => (over?.id === course.id ? (over.after ? ' is-drop-after' : ' is-drop-before') : '')
  const onDrop = (event: DragEvent, semester: number) => {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/plain') || draggingId
    endDrag()
    if (id) reorder(id, semester, null)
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
        <span className={`english-counter${english >= ENGLISH_REQUIRED ? ' is-complete' : ''}`}>
          <Icon name={english >= ENGLISH_REQUIRED ? 'check' : 'info'} size={16} />En inglés <strong>{english} de {ENGLISH_REQUIRED}</strong>
        </span>
        <div className="planning-toolbar__checks">
          <label className="check-row"><input type="checkbox" checked={showCodes} onChange={(event) => onShowCodesChange(event.target.checked)} /><span>Mostrar códigos</span></label>
          <label className="check-row"><input type="checkbox" checked={hideDone} onChange={(event) => setHideDone(event.target.checked)} /><span>Ocultar cursadas</span></label>
        </div>
      </div>

      {notice && (
        <div className="alert alert--error planning-notice" role="alert">
          <Icon name="alert" size={20} /><span>{notice}</span>
        </div>
      )}

      <div className={`semester-board${view === 'completa' ? ' semester-board--overview' : ''}`} style={{ '--semesters': periods.length } as CSSProperties} data-tutorial="course-planner">
        {periods.map((semester) => {
          const inSemester = courses.filter((course) => course.plannedSemester === semester)
          const shown = inSemester.filter(isVisible)
          const credits = inSemester.reduce((sum, course) => sum + course.credits, 0)
          return (
            <section
              className={`semester-column${isSummer(semester) ? ' semester-column--summer' : ''}${dropSemester === semester ? ' is-drop-target' : ''}`}
              key={semester}
              aria-labelledby={`semester-${semester}`}
              onDragOver={(event) => { if (draggingId) { event.preventDefault(); setDropSemester(semester) } }}
              onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropSemester(null) }}
              onDrop={(event) => onDrop(event, semester)}
            >
              <header className="semester-column__header">
                <h2 id={`semester-${semester}`}>{view === 'completa' ? periodShortLabel(semester) : periodLabel(semester)}</h2>
                <span>{formatCredits(credits)} cr.</span>
                {isSummer(semester) && inSemester.length === 0 && (
                  <button type="button" className="icon-button icon-button--sm" aria-label="Quitar este verano" title="Quitar este verano" onClick={() => onSummersChange(summers.filter((item) => item !== semester))}><Icon name="close" size={16} /></button>
                )}
              </header>
              {credits > loadLimit(semester) && (
                <p className="semester-column__warn"><Icon name="alert" size={14} />Podrías exceder el límite de carga ({loadLimit(semester)} cr.)</p>
              )}
              <div className="course-list">
                {shown.map((course, shownIndex) => {
                  const requirements = prerequisitesOf(course, courses)
                  const unmet = unmetPrerequisites(course, courses)
                  const here = periods.indexOf(semester)
                  const previousPeriod = periods[here - 1] ?? semester - 1
                  const nextPeriod = periods[here + 1] ?? Math.floor(semester) + 1
                  const previous = canPlaceIn(course, previousPeriod, courses)
                  const next = canPlaceIn(course, nextPeriod, courses)
                  if (view === 'completa') {
                    const related = hoverId && (hoverId === course.id || prerequisitesOf(course, courses).some((item) => item.id === hoverId) || dependentsOf(course, courses).some((item) => item.id === hoverId))
                    return (
                      <article
                        className={`mini-card mini-card--${course.block} mini-card--${course.status}${related ? ' is-related' : ''}${hoverId && !related ? ' is-dim' : ''}${draggingId === course.id ? ' is-dragging' : ''}${dropClass(course)}`}
                        key={course.id}
                        draggable
                        {...cardDrag(course)}
                        title={`${displayName(course)}${course.english ? ' (en inglés)' : ''} · ${formatCredits(course.credits)} cr. · ${STATUS_LABELS[course.status]}${requirements.length ? ` · Requiere: ${requirements.map(displayName).join(', ')}` : ''}`}
                        onMouseEnter={() => setHoverId(course.id)}
                        onMouseLeave={() => setHoverId(null)}
                        onDragStart={(event) => onDragStart(event, course)}
                        onDragEnd={endDrag}
                      >
                        <span className="mini-card__text">
                          <span className="mini-card__name">{displayName(course)}{course.english && hasEnglishVersion(course) ? ' · EN' : ''}</span>
                          {showCodes && courseCode(course) && <small className="course-code">{courseCode(course)}</small>}
                        </span>
                        <span className="mini-card__credits">{formatCredits(course.credits)}</span>
                      </article>
                    )
                  }
                  return (
                    <article
                      className={`course-card course-card--${course.block}${course.elective ? ' course-card--elective' : ''}${course.status === 'cursada' ? ' is-done' : ''}${draggingId === course.id ? ' is-dragging' : ''}${dropClass(course)}`}
                      key={course.id}
                      draggable
                      {...cardDrag(course)}
                      onDragStart={(event) => onDragStart(event, course)}
                      onDragEnd={endDrag}
                    >
                      <header className="course-card__top">
                        <span className="course-tag">{course.elective ? ELECTIVE_TAGS[course.elective] : BLOCK_LABELS[course.block]}</span>
                        <span className="course-card__credits">{formatCredits(course.credits)}</span>
                      </header>

                      {course.elective ? (
                        <div><ElectivePicker course={course} onChange={(choice) => update(course.id, { choice, english: false })} />{showCodes && courseCode(course) && <small className="course-code">{courseCode(course)}</small>}</div>
                      ) : (
                        <h3>{course.name}{showCodes && courseCode(course) && <small className="course-code">{courseCode(course)}</small>}</h3>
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
                        <button type="button" className="icon-button" aria-label={`Mover a ${periodLabel(previousPeriod)}`} aria-disabled={!previous.ok} title={previous.ok ? periodLabel(previousPeriod) : previous.reason} onClick={() => moveTo(course, previousPeriod)}><Icon name="chevron-left" size={16} /></button>
                        <button type="button" className="icon-button" aria-label="Subir en el semestre" aria-disabled={shownIndex === 0} title="Subir" onClick={() => moveVertical(course, -1, shown)}><Icon name="chevron-up" size={16} /></button>
                        <button type="button" className="icon-button" aria-label="Bajar en el semestre" aria-disabled={shownIndex === shown.length - 1} title="Bajar" onClick={() => moveVertical(course, 1, shown)}><Icon name="chevron" size={16} /></button>
                        <button type="button" className="icon-button" aria-label={`Mover a ${periodLabel(nextPeriod)}`} aria-disabled={!next.ok} title={next.ok ? periodLabel(nextPeriod) : next.reason} onClick={() => moveTo(course, nextPeriod)}><Icon name="chevron-right" size={16} /></button>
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

      <div className="planning-add" data-tutorial="planning-add">
        <button className="button button--secondary" type="button" disabled={count >= MAX_SEMESTER} onClick={() => onMinSemestersChange(count + 1)}>+ Agregar semestre</button>
        {availableSummers.length > 0 && (
          <label className="planning-add__summer">
            <span className="sr-only">Agregar un verano</span>
            <select className="select--action" value="" onChange={(event) => { if (event.target.value) onSummersChange([...summers, Number(event.target.value)]) }}>
              <option value="">+ Agregar verano…</option>
              {availableSummers.map((period) => <option key={period} value={period}>Después del semestre {Math.floor(period)}</option>)}
            </select>
          </label>
        )}
        {count > MIN_SEMESTERS && lastIsEmpty && <button className="button button--secondary" type="button" onClick={() => onMinSemestersChange(count - 1)}>Quitar el semestre {count}</button>}
        {count > MIN_SEMESTERS && <span className="planning-add__note">Tu plan tiene {count} semestres.</span>}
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
