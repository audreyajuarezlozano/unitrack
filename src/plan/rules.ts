/* Reglas del plan: seriación (materias que dependen de otras) y totales por bloque. */
import type { Block, Course, CourseStatus } from '../types'
import { ELECTIVE_NAMES } from './courses'

export const MAX_SEMESTER = 8

export const BLOCK_LABELS: Record<Block, string> = {
  profesional: 'Profesional',
  interdisciplinario: 'Interdisciplinario',
  anahuac: 'Anáhuac',
}

export const STATUS_LABELS: Record<CourseStatus, string> = {
  pendiente: 'Pendiente',
  'en-curso': 'En curso',
  cursada: 'Cursada',
}

export interface Verdict {
  ok: boolean
  reason?: string
}

/** Nombre que se muestra: en una electiva, la materia elegida o el tipo de electiva. */
export function displayName(course: Course): string {
  if (!course.elective) return course.name
  return course.choice?.trim() || ELECTIVE_NAMES[course.elective]
}

export function prerequisitesOf(course: Course, courses: Course[]): Course[] {
  return course.prerequisites.map((id) => courses.find((item) => item.id === id)).filter((item): item is Course => Boolean(item))
}

export function dependentsOf(course: Course, courses: Course[]): Course[] {
  return courses.filter((item) => item.prerequisites.includes(course.id))
}

/** Una materia requisito cuenta si ya está cursada o si el alumno la planeó en un semestre anterior. */
export function isPrerequisiteMet(requirement: Course, course: Course): boolean {
  return requirement.status === 'cursada' || requirement.plannedSemester < course.plannedSemester
}

/** Requisitos que todavía no se cumplen para la posición actual de la materia. */
export function unmetPrerequisites(course: Course, courses: Course[]): Course[] {
  return prerequisitesOf(course, courses).filter((requirement) => !isPrerequisiteMet(requirement, course))
}

/** Primer y último semestre donde la materia puede ir sin romper la seriación. */
export function semesterBounds(course: Course, courses: Course[]): { min: number; max: number } {
  const min = Math.max(1, ...prerequisitesOf(course, courses).filter((item) => item.status !== 'cursada').map((item) => item.plannedSemester + 1))
  const max = Math.min(MAX_SEMESTER, ...dependentsOf(course, courses).map((item) => item.plannedSemester - 1))
  return { min, max }
}

export function canPlaceIn(course: Course, semester: number, courses: Course[]): Verdict {
  if (semester < 1 || semester > MAX_SEMESTER) return { ok: false, reason: 'No hay más semestres en el plan.' }
  const requirements = prerequisitesOf(course, courses).filter((item) => item.status !== 'cursada' && item.plannedSemester >= semester)
  if (requirements.length) return { ok: false, reason: `Antes necesitas ${requirements.map(displayName).join(' y ')}.` }
  const dependents = dependentsOf(course, courses).filter((item) => item.plannedSemester <= semester)
  if (dependents.length) return { ok: false, reason: `${dependents.map(displayName).join(' y ')} depende${dependents.length > 1 ? 'n' : ''} de esta materia y va antes o en ese semestre.` }
  return { ok: true }
}

export function canSetStatus(course: Course, status: CourseStatus, courses: Course[]): Verdict {
  if (status === 'pendiente') {
    const started = dependentsOf(course, courses).filter((item) => item.status !== 'pendiente')
    return started.length ? { ok: false, reason: `${started.map(displayName).join(' y ')} ya ${started.length > 1 ? 'están' : 'está'} en curso o cursada.` } : { ok: true }
  }
  const missing = prerequisitesOf(course, courses).filter((item) => item.status !== 'cursada')
  return missing.length ? { ok: false, reason: `Primero cursa ${missing.map(displayName).join(' y ')}.` } : { ok: true }
}

export interface BlockTotals {
  block: Block
  total: number
  done: number
  current: number
}

export function totalsByBlock(courses: Course[]): BlockTotals[] {
  return (Object.keys(BLOCK_LABELS) as Block[]).map((block) => {
    const items = courses.filter((item) => item.block === block)
    const sum = (list: Course[]) => list.reduce((total, item) => total + item.credits, 0)
    return {
      block,
      total: sum(items),
      done: sum(items.filter((item) => item.status === 'cursada')),
      current: sum(items.filter((item) => item.status === 'en-curso')),
    }
  })
}

export const formatCredits = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(1))
