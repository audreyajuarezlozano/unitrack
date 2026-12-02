export type CourseStatus = 'pendiente' | 'en-curso' | 'cursada'

/** Los tres bloques del plan de estudios. */
export type Block = 'profesional' | 'interdisciplinario' | 'anahuac'

/** Electivas: la materia concreta la elige el alumno de un catálogo que cambia cada semestre. */
export type ElectiveKind = 'minor' | 'taller' | 'interdisciplinaria' | 'anahuac'

export interface Course {
  id: string
  code?: string
  name: string
  credits: number
  block: Block
  /** Semestre en que el plan de referencia ubica la materia. */
  recommendedSemester: number
  /** Semestre en que el alumno planea cursarla. */
  plannedSemester: number
  status: CourseStatus
  /** Ids de las materias que deben cursarse antes (seriación). */
  prerequisites: string[]
  /** Solo en electivas: de qué tipo es. */
  elective?: ElectiveKind
  /** Solo en electivas: la materia que el alumno eligió. */
  choice?: string
  /** Pertenece a la Ruta Liderazgo-Emprendimiento. */
  leRoute?: boolean
}

/** Lo único que se guarda por materia; el resto sale de la definición del plan. */
export interface PlanEntry {
  id: string
  plannedSemester: number
  status: CourseStatus
  choice?: string
  credits?: number
}

export interface StoredUser {
  id: string
  name: string
  email: string
  password: string
  studentId: string
  career: string
  semester: number
  scholarship: string
  /** Porcentaje de beca del semestre en curso. */
  scholarshipPercent: number
  /** Porcentaje de beca por semestre (clave = número de semestre); puede cambiar de uno a otro. */
  scholarshipBySemester?: Record<string, number>
}

export type SessionUser = Omit<StoredUser, 'password'>

export interface UniversityEvent {
  id: string
  title: string
  date: string
  start: string
  end: string
  category: 'academico' | 'tramite' | 'comunidad' | 'receso'
  location: string
  description: string
  signal?: 'course-adjustment' | 'semester-start' | 'first-evaluation' | 'registration-payment' | 'tuition-payment' | 'holiday' | 'service-social' | 'second-evaluation'
}

export type AppView = 'planeacion' | 'progreso' | 'calendario' | 'finanzas'
