export type CourseStatus = 'pendiente' | 'en-curso' | 'cursada'

export interface Course {
  id: string
  name: string
  credits: number
  semester: number
  plannedSemester: number
  status: CourseStatus
  selected: boolean
  kind?: 'normal' | 'electiva' | 'taller'
  optionGroup?: string
}

export interface StoredUser {
  id: string
  name: string
  email: string
  studentId: string
  career: string
  semester: number
  scholarship: string
  scholarshipPercent: number
  passwordHash: string
  passwordSalt: string
}

export interface SessionUser extends Omit<StoredUser, 'passwordHash' | 'passwordSalt'> {}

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
