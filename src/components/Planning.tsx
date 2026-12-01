import { useMemo, useState } from 'react'
import type { Course, CourseStatus } from '../types'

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

type PlanView = 'completa' | 'seleccionadas'

const STATUS_LABELS: Record<CourseStatus, string> = {
  pendiente: 'Pendiente',
  'en-curso': 'En curso',
  cursada: 'Cursada',
}

const COURSE_TONES = ['talleres', 'electivas', 'humanidades', 'idiomas', 'deportes', 'servicio', 'minor'] as const

export function Planning({
  courses,
  onCoursesChange,
  onViewProgress,
  onSave,
  onRevert,
  isDirty,
  hasSaved,
  saving,
  reverting,
}: PlanningProps) {
  const [view, setView] = useState<PlanView>('completa')

  const selected = useMemo(() => courses.filter((course) => course.selected), [courses])
  const selectedCredits = useMemo(() => selected.reduce((sum, course) => sum + course.credits, 0), [selected])
  const optionGroups = useMemo(() => {
    const groups = new Map<string, Course[]>()
    courses.forEach((course) => {
      if (!course.optionGroup) return
      groups.set(course.optionGroup, [...(groups.get(course.optionGroup) ?? []), course])
    })
    return groups
  }, [courses])

  const updateCourse = (id: string, patch: Partial<Course>) => {
    onCoursesChange(courses.map((course) => (course.id === id ? { ...course, ...patch } : course)))
  }

  const chooseOption = (group: string, id: string) => {
    onCoursesChange(courses.map((course) => {
      if (course.optionGroup !== group) return course
      return { ...course, selected: id !== '' && course.id === id }
    }))
  }

  const semesters = Array.from({ length: 8 }, (_, index) => index + 1)
  const visibleCourses = courses.filter((course) => !course.optionGroup && (view === 'completa' || course.selected))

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
          <p className="page-intro">Organiza tus materias por semestre y guarda tu plan académico.</p>
        </div>
        <div className="heading-actions">
          <button className="button button--secondary" type="button" onClick={onViewProgress}>Ver progreso</button>
        </div>
      </header>

      <div className="planning-toolbar" aria-label="Resumen y visualización de la planeación">
        <div className="planning-stats" aria-live="polite">
          <div><strong>{selected.length}</strong><span>materias elegidas</span></div>
          <div><strong>{selectedCredits}</strong><span>créditos planeados</span></div>
        </div>
        <fieldset className="segmented-control" data-tutorial="planning-view-toggle">
          <legend className="sr-only">Visualizar planeación</legend>
          <button className={view === 'completa' ? 'is-active' : ''} type="button" aria-pressed={view === 'completa'} onClick={() => setView('completa')}>Plan completo</button>
          <button className={view === 'seleccionadas' ? 'is-active' : ''} type="button" aria-pressed={view === 'seleccionadas'} onClick={() => setView('seleccionadas')}>Solo elegidas</button>
        </fieldset>
      </div>

      {view === 'seleccionadas' && selected.length === 0 && (
        <div className="inline-empty" role="status">Aún no has elegido materias para tu planeación.</div>
      )}

      <div className="semester-board" data-tutorial="course-planner">
        {semesters.map((semester) => {
          const semesterCourses = visibleCourses.filter((course) => course.plannedSemester === semester)
          const groupEntries = [...optionGroups.entries()].filter(([, options]) => {
            const chosen = options.find((course) => course.selected)
            const targetSemester = chosen?.plannedSemester ?? options[0]?.plannedSemester
            return targetSemester === semester && (view === 'completa' || Boolean(chosen))
          })
          if (view === 'seleccionadas' && semesterCourses.length === 0 && groupEntries.length === 0) return null

          return (
            <section className="semester-column" key={semester} aria-labelledby={`semester-${semester}`}>
              <header className="semester-column__header">
                <h2 id={`semester-${semester}`}>Semestre {semester}</h2>
                <span>{semesterCourses.length + groupEntries.length} materias</span>
              </header>
              <div className="course-list">
                {semesterCourses.map((course) => (
                  <article className={`course-card course-card--${course.status} course-card--${COURSE_TONES[(course.semester - 1) % COURSE_TONES.length]}${course.selected ? ' is-selected' : ''}`} key={course.id}>
                    <label className="course-card__select">
                      <input type="checkbox" checked={course.selected} onChange={(event) => updateCourse(course.id, { selected: event.target.checked })} />
                      <span>{course.selected ? 'Elegida' : 'Agregar'}</span>
                    </label>
                    <h3>{course.name}</h3>
                    <p>{course.credits} créditos</p>
                    <label className="field field--compact">
                      <span>Estado</span>
                      <select value={course.status} onChange={(event) => updateCourse(course.id, { status: event.target.value as CourseStatus })}>
                        {Object.entries(STATUS_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                      </select>
                    </label>
                    <label className="field field--compact">
                      <span>Semestre planeado</span>
                      <select value={course.plannedSemester} onChange={(event) => updateCourse(course.id, { plannedSemester: Number(event.target.value) })}>
                        {semesters.map((value) => <option value={value} key={value}>Semestre {value}</option>)}
                      </select>
                    </label>
                  </article>
                ))}

                {groupEntries.map(([group, options]) => {
                  const chosen = options.find((course) => course.selected)
                  return (
                    <article className={`course-card course-card--option${chosen ? ' is-selected' : ''}`} key={group}>
                      <span className="course-card__kind">Taller electivo</span>
                      <h3>{chosen?.name ?? 'Elige una opción'}</h3>
                      <p>{options[0]?.credits ?? 0} créditos · se contabiliza una sola vez</p>
                      <label className="field field--compact">
                        <span>Opción disponible</span>
                        <select value={chosen?.id ?? ''} onChange={(event) => chooseOption(group, event.target.value)}>
                          <option value="">Sin elegir</option>
                          {options.map((option) => <option value={option.id} key={option.id}>{option.name}</option>)}
                        </select>
                      </label>
                      {chosen && (
                        <>
                          <label className="field field--compact">
                            <span>Estado</span>
                            <select value={chosen.status} onChange={(event) => updateCourse(chosen.id, { status: event.target.value as CourseStatus })}>
                              {Object.entries(STATUS_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                            </select>
                          </label>
                          <label className="field field--compact">
                            <span>Semestre planeado</span>
                            <select value={chosen.plannedSemester} onChange={(event) => updateCourse(chosen.id, { plannedSemester: Number(event.target.value) })}>
                              {semesters.map((value) => <option value={value} key={value}>Semestre {value}</option>)}
                            </select>
                          </label>
                        </>
                      )}
                    </article>
                  )
                })}

                {semesterCourses.length === 0 && groupEntries.length === 0 && <p className="semester-column__empty">Sin materias planeadas</p>}
              </div>
            </section>
          )
        })}
      </div>

      <div className="planning-actions" data-tutorial="planning-actions">
        <button className="button button--ghost" type="button" disabled={!hasSaved || !isDirty || saving || reverting} onClick={onRevert}>
          {reverting ? <><span className="spinner" aria-hidden="true" /> Restaurando…</> : 'Revertir'}
        </button>
        <button className="button button--primary" type="button" disabled={!isDirty || saving || reverting} onClick={onSave}>
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </section>
  )
}

export default Planning
