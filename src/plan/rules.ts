/* Reglas del plan: seriación (materias que dependen de otras) y totales por bloque. */
import type { Block, Course, CourseStatus } from '../types'
import { ELECTIVE_NAMES, ENGLISH_ELECTIVES, ENGLISH_FIXED } from './courses'

/** El plan empieza con 8 semestres; el alumno puede agregar más (hasta MAX_SEMESTER) si va con retraso. */
export const MIN_SEMESTERS = 8
export const MAX_SEMESTER = 16

/** Cuántas columnas necesita el plan: 8 como mínimo, o más si hay materias planeadas después. */
export const semesterCount = (courses: Course[]) => Math.max(MIN_SEMESTERS, ...courses.map((course) => Math.floor(course.plannedSemester)))

/*
  Periodos del plan: los semestres son números enteros (1, 2, 3…) y el verano que sigue al semestre N
  es N + 0.5. Así el orden y la seriación funcionan igual para los dos.
*/
export const isSummer = (period: number) => !Number.isInteger(period)
export const summerAfter = (semester: number) => semester + 0.5
export const periodLabel = (period: number) => (isSummer(period) ? `Verano · después del semestre ${Math.floor(period)}` : `Semestre ${period}`)
export const periodShortLabel = (period: number) => (isSummer(period) ? `Verano ${Math.floor(period)}º` : `Sem. ${period}`)

/** Límite de carga: 60 créditos en un semestre regular y 21 en verano (el verano dura un mes). */
export const REGULAR_LOAD_LIMIT = 60
export const SUMMER_LOAD_LIMIT = 21
export const loadLimit = (period: number) => (isSummer(period) ? SUMMER_LOAD_LIMIT : REGULAR_LOAD_LIMIT)

/** Todos los periodos en orden: los semestres regulares y los veranos que el alumno agregó o que ya tienen materias. */
export function planPeriods(courses: Course[], summers: number[], minRegular = 0): number[] {
  const regular = Math.max(semesterCount(courses), minRegular)
  const extra = new Set([...summers, ...courses.map((course) => course.plannedSemester).filter(isSummer)])
  return [...Array.from({ length: regular }, (_, index) => index + 1), ...extra].sort((a, b) => a - b)
}

/** Último semestre en que todavía queda algo por cursar (0 si ya terminó). */
export const lastPendingSemester = (courses: Course[]) => Math.max(0, ...courses.filter((course) => course.status !== 'cursada').map((course) => course.plannedSemester))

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

/* ── Tipos específicos de materia (más finos que los tres bloques) ─────────── */
export type CourseKind = 'carrera' | 'minor' | 'taller' | 'interdisciplinaria' | 'emprendimiento' | 'humanidades' | 'anahuac'

export const KIND_LABELS: Record<CourseKind, string> = {
  carrera: 'Materias de la carrera',
  minor: 'Minor',
  taller: 'Talleres',
  interdisciplinaria: 'Electivas interdisciplinarias',
  emprendimiento: 'Emprendimiento y resp. social',
  humanidades: 'Humanidades y liderazgo',
  anahuac: 'Electivas Anáhuac',
}

export const KINDS_BY_BLOCK: Record<Block, CourseKind[]> = {
  profesional: ['carrera', 'minor'],
  interdisciplinario: ['taller', 'interdisciplinaria', 'emprendimiento'],
  anahuac: ['humanidades', 'anahuac'],
}

export function courseKind(course: Course): CourseKind {
  if (course.elective) return course.elective === 'minor' ? 'minor' : course.elective === 'taller' ? 'taller' : course.elective === 'interdisciplinaria' ? 'interdisciplinaria' : 'anahuac'
  if (course.block === 'profesional') return 'carrera'
  return course.block === 'interdisciplinario' ? 'emprendimiento' : 'humanidades'
}

/* ── Materias en inglés ────────────────────────────────────────────────────── */
/** ¿Existe una versión en inglés de esta materia? En electivas depende de la materia elegida. */
export function hasEnglishVersion(course: Course): boolean {
  if (!course.elective) return ENGLISH_FIXED.includes(course.id)
  return Boolean(course.choice && ENGLISH_ELECTIVES[course.elective].includes(course.choice))
}

export const englishCount = (courses: Course[]) => courses.filter((course) => course.english && hasEnglishVersion(course)).length

/* ── Avance de carrera ─────────────────────────────────────────────────────── */
/** Marca como cursadas las materias de semestres anteriores al actual, en curso las del actual y pendientes las siguientes. */
export function applySemesterProgress(courses: Course[], semester: number): Course[] {
  return courses.map((course) => ({
    ...course,
    status: course.plannedSemester < semester ? 'cursada' : course.plannedSemester === semester ? 'en-curso' : 'pendiente',
  }))
}

export const creditsInSemester = (courses: Course[], semester: number) => courses.filter((course) => course.plannedSemester === semester).reduce((sum, course) => sum + course.credits, 0)

export interface KindTotals {
  kind: CourseKind
  block: Block
  total: number
  done: number
  current: number
}

/** Créditos por cada una de las 7 categorías específicas, agrupadas por bloque. */
export function totalsByKind(courses: Course[]): KindTotals[] {
  const sum = (list: Course[]) => list.reduce((total, item) => total + item.credits, 0)
  return (Object.keys(KINDS_BY_BLOCK) as Block[]).flatMap((block) =>
    KINDS_BY_BLOCK[block].map((kind) => {
      const items = courses.filter((item) => courseKind(item) === kind)
      return { kind, block, total: sum(items), done: sum(items.filter((item) => item.status === 'cursada')), current: sum(items.filter((item) => item.status === 'en-curso')) }
    }),
  )
}
