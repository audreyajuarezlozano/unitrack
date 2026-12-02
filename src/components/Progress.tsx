import type { CSSProperties } from 'react'
import { BLOCK_LABELS, displayName, lastPendingSemester, englishCount, ENGLISH_REQUIRED, formatCredits, STATUS_LABELS as ALL_STATUS_LABELS, totalsByBlock } from '../plan'
import type { Course, CourseStatus } from '../types'

export interface ProgressProps {
  courses: Course[]
  semester: number
  /** Semestres que tiene el plan (incluye los vacíos que el alumno agregó). */
  planLength: number
  onBack: () => void
}

const STATUS_LABELS: Record<CourseStatus, string> = {
  cursada: 'Cursadas',
  'en-curso': ALL_STATUS_LABELS['en-curso'],
  pendiente: 'Pendientes',
}

export function Progress({ courses, semester, planLength, onBack }: ProgressProps) {
  const plan = courses
  // El último semestre del plan cuenta, aunque los semestres que agregaste todavía estén vacíos.
  const finalSemester = Math.max(lastPendingSemester(plan), planLength > 8 ? planLength : 0)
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
        <button className="button button--secondary" type="button" onClick={onBack}>Ver planeación</button>
      </section>
    )
  }

  return (
    <section className="progress-page" aria-labelledby="progress-title">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Progreso académico</p>
          <h1 id="progress-title">Tu recorrido, de un vistazo</h1>
        </div>
        <div className="heading-actions">
          <button className="button button--secondary" type="button" onClick={onBack}>Ver planeación</button>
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
        <article className="metric-card"><span>Créditos completados</span><strong>{formatCredits(completedCredits)}</strong><small>de {formatCredits(totalCredits)} totales</small></article>
        <article className="metric-card"><span>Créditos pendientes</span><strong>{formatCredits(pendingCredits)}</strong><small>incluye {formatCredits(currentCredits)} en curso</small></article>
        <article className="metric-card"><span>Semestres restantes</span><strong>{Math.max(0, finalSemester - semester)}</strong><small>{finalSemester === 0 ? 'Plan completado' : `terminas en el semestre ${finalSemester}`}</small></article>
        <article className="metric-card"><span>Materias en inglés</span><strong>{englishCount(plan)}</strong><small>de {ENGLISH_REQUIRED} requeridas</small></article>
        <article className="metric-card"><span>Materias cursadas</span><strong>{plan.filter((course) => course.status === 'cursada').length}</strong><small>de {plan.length} materias</small></article>
      </div>

      <section className="progress-blocks" aria-labelledby="blocks-title">
        <div className="section-heading">
          <h2 id="blocks-title">Créditos por bloque</h2>
        </div>
        <div className="block-summary">
          {totalsByBlock(plan).map((item) => (
            <article className={`block-stat block-stat--${item.block}`} key={item.block}>
              <span>{BLOCK_LABELS[item.block]}</span>
              <strong>{formatCredits(item.done)}<small> / {formatCredits(item.total)} cr.</small></strong>
              <div className="block-stat__bar" style={{ '--done': `${(item.done / item.total) * 100}%`, '--current': `${(item.current / item.total) * 100}%` } as CSSProperties} />
            </article>
          ))}
        </div>
      </section>

      <section className="progress-chart" aria-labelledby="chart-title">
        <div className="section-heading">
          <h2 id="chart-title">Créditos por estado</h2>
        </div>
        <div className="stacked-bar" role="img" aria-label={`${completedCredits} créditos cursados, ${currentCredits} en curso y ${Math.max(0, totalCredits - completedCredits - currentCredits)} pendientes`}>
          <span className="stacked-bar__completed" style={{ width: `${percentage}%` }} />
          <span className="stacked-bar__current" style={{ width: `${currentPercentage}%` }} />
          <span className="stacked-bar__pending" />
        </div>
        <ul className="chart-legend">
          <li><span className="legend-dot legend-dot--completed" /> Cursados: {formatCredits(completedCredits)}</li>
          <li><span className="legend-dot legend-dot--current" /> En curso: {formatCredits(currentCredits)}</li>
          <li><span className="legend-dot legend-dot--pending" /> Pendientes: {formatCredits(Math.max(0, totalCredits - completedCredits - currentCredits))}</li>
        </ul>
      </section>

      <div className="status-columns">
        {(Object.keys(STATUS_LABELS) as CourseStatus[]).map((status) => {
          const matches = plan.filter((course) => course.status === status)
          return (
            <section className={`status-list status-list--${status}`} key={status} aria-labelledby={`status-${status}`}>
              <header><h2 id={`status-${status}`}>{STATUS_LABELS[status]}</h2><span>{matches.length}</span></header>
              {matches.length === 0 ? <p className="status-list__empty">No hay materias en este estado.</p> : (
                <ul>{matches.map((course) => <li key={course.id}><span>{displayName(course)}</span><strong>{formatCredits(course.credits)} cr.</strong></li>)}</ul>
              )}
            </section>
          )
        })}
      </div>
    </section>
  )
}

export default Progress
