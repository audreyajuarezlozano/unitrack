import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import type { Course, CourseStatus } from '../types'

export interface ProgressProps {
  courses: Course[]
  onBack: () => void
}

const STATUS_LABELS: Record<CourseStatus, string> = {
  cursada: 'Cursadas',
  'en-curso': 'En curso',
  pendiente: 'Pendientes',
}

function normalizedPlan(courses: Course[]): Course[] {
  const normal = courses.filter((course) => !course.optionGroup)
  const groups = new Map<string, Course[]>()
  courses.forEach((course) => {
    if (!course.optionGroup) return
    groups.set(course.optionGroup, [...(groups.get(course.optionGroup) ?? []), course])
  })
  const onePerGroup = [...groups.values()].map((options) => {
    const chosen = options.find((course) => course.selected)
    if (chosen) return chosen
    return { ...options[0], id: `pending-${options[0].optionGroup}`, name: 'Taller electivo por elegir', status: 'pendiente' as const, selected: false }
  })
  return [...normal, ...onePerGroup]
}

export function Progress({ courses, onBack }: ProgressProps) {
  const plan = useMemo(() => normalizedPlan(courses), [courses])
  const totalCredits = plan.reduce((sum, course) => sum + course.credits, 0)
  const completedCredits = plan.filter((course) => course.status === 'cursada').reduce((sum, course) => sum + course.credits, 0)
  const currentCredits = plan.filter((course) => course.status === 'en-curso').reduce((sum, course) => sum + course.credits, 0)
  const pendingCredits = Math.max(0, totalCredits - completedCredits)
  const percentage = totalCredits === 0 ? 0 : Math.round((completedCredits / totalCredits) * 100)
  const currentPercentage = totalCredits === 0 ? 0 : (currentCredits / totalCredits) * 100

  if (courses.length === 0) {
    return (
      <section className="empty-state" aria-labelledby="progress-empty-title">
        <span className="empty-state__icon" aria-hidden="true">↗</span>
        <h1 id="progress-empty-title">Todavía no hay progreso que mostrar</h1>
        <p>Necesitas un plan académico para calcular tus indicadores.</p>
        <button className="button button--secondary" type="button" onClick={onBack}>Volver a Planeación</button>
      </section>
    )
  }

  return (
    <section className="progress-page" aria-labelledby="progress-title">
      <header className="page-heading">
        <div>
          <button className="back-link" type="button" onClick={onBack}>← Volver a Planeación</button>
          <p className="eyebrow">Progreso académico</p>
          <h1 id="progress-title">Tu recorrido, de un vistazo</h1>
          <p className="page-intro">Consulta el avance de tu plan académico por créditos y materias cursadas.</p>
        </div>
      </header>

      <div className="progress-hero">
        <div className="progress-ring" style={{ '--progress': `${percentage * 3.6}deg` } as CSSProperties} aria-label={`${percentage}% de avance`} role="img">
          <div><strong>{percentage}%</strong><span>completado</span></div>
        </div>
        <div className="progress-copy">
          <h2>{percentage === 0 ? 'Tu avance comienza aquí' : percentage === 100 ? '¡Plan completado!' : 'Sigues construyendo tu camino'}</h2>
          <p>La fórmula es: créditos de materias cursadas ÷ créditos totales del plan × 100. Las materias en curso todavía cuentan como pendientes de completar.</p>
        </div>
      </div>

      <div className="metric-grid">
        <article className="metric-card"><span>Créditos completados</span><strong>{completedCredits}</strong><small>de {totalCredits} totales</small></article>
        <article className="metric-card"><span>Créditos pendientes</span><strong>{pendingCredits}</strong><small>incluye {currentCredits} en curso</small></article>
        <article className="metric-card"><span>Materias cursadas</span><strong>{plan.filter((course) => course.status === 'cursada').length}</strong><small>de {plan.length} materias</small></article>
      </div>

      <section className="progress-chart" aria-labelledby="chart-title">
        <div className="section-heading">
          <div><p className="eyebrow">Distribución</p><h2 id="chart-title">Créditos por estado</h2></div>
        </div>
        <div className="stacked-bar" role="img" aria-label={`${completedCredits} créditos cursados, ${currentCredits} en curso y ${Math.max(0, totalCredits - completedCredits - currentCredits)} pendientes`}>
          <span className="stacked-bar__completed" style={{ width: `${percentage}%` }} />
          <span className="stacked-bar__current" style={{ width: `${currentPercentage}%` }} />
          <span className="stacked-bar__pending" />
        </div>
        <ul className="chart-legend">
          <li><span className="legend-dot legend-dot--completed" /> Cursados: {completedCredits}</li>
          <li><span className="legend-dot legend-dot--current" /> En curso: {currentCredits}</li>
          <li><span className="legend-dot legend-dot--pending" /> Pendientes: {Math.max(0, totalCredits - completedCredits - currentCredits)}</li>
        </ul>
      </section>

      <div className="status-columns">
        {(Object.keys(STATUS_LABELS) as CourseStatus[]).map((status) => {
          const matches = plan.filter((course) => course.status === status)
          return (
            <section className={`status-list status-list--${status}`} key={status} aria-labelledby={`status-${status}`}>
              <header><h2 id={`status-${status}`}>{STATUS_LABELS[status]}</h2><span>{matches.length}</span></header>
              {matches.length === 0 ? <p className="status-list__empty">No hay materias en este estado.</p> : (
                <ul>{matches.map((course) => <li key={course.id}><span>{course.name}</span><strong>{course.credits} cr.</strong></li>)}</ul>
              )}
            </section>
          )
        })}
      </div>
    </section>
  )
}

export default Progress
