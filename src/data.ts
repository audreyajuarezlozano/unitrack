import { addDays, toDateKey } from './lib/dates'
import type { UniversityEvent } from './types'

export const SCHOLARSHIP_OPTIONS = ['Sin beca', 'Académica', 'Deportiva', 'Socioeconómica']

/** Usuario de prueba: se crea solo la primera vez que se abre la app. */
export const DEMO_USER = {
  id: 'demo-user',
  name: 'Mariana Torres',
  email: 'demo@anahuac.mx',
  password: 'Demo1234',
  studentId: '00345678',
  career: 'Diseño Multimedia',
  semester: 4,
  scholarship: 'Académica',
  scholarshipPercent: 35,
}

/** Eventos de ejemplo del calendario, calculados a partir de la fecha de hoy. */
export const createDemoEvents = (today: Date): UniversityEvent[] => [
  {
    id: 'CAL-EVT-001',
    title: 'Ajuste en selección de cursos',
    date: toDateKey(addDays(today, -2)),
    start: '09:00',
    end: '13:00',
    category: 'tramite',
    signal: 'course-adjustment',
    location: 'Servicios Escolares',
    description: 'Periodo para ajustar la selección de cursos.',
  },
  {
    id: 'CAL-EVT-002',
    title: 'Inicio del semestre',
    date: toDateKey(today),
    start: '10:00',
    end: '11:30',
    category: 'academico',
    signal: 'semester-start',
    location: 'Aula B-204',
    description: 'Inicio del periodo académico agosto–diciembre.',
  },
  {
    id: 'CAL-EVT-003',
    title: 'Pláticas de servicio social',
    date: toDateKey(today),
    start: '16:00',
    end: '19:00',
    category: 'comunidad',
    signal: 'service-social',
    location: 'Explanada central',
    description: 'Sesiones informativas sobre servicio social.',
  },
  {
    id: 'CAL-EVT-004',
    title: 'Periodo para primera evaluación parcial',
    date: toDateKey(addDays(today, 2)),
    start: '08:00',
    end: '09:00',
    category: 'academico',
    signal: 'first-evaluation',
    location: 'Plataforma institucional',
    description: 'Periodo establecido para la primera evaluación parcial.',
  },
  {
    id: 'CAL-EVT-005',
    title: 'Fecha límite de pago de inscripción',
    date: toDateKey(addDays(today, 5)),
    start: '17:00',
    end: '20:00',
    category: 'tramite',
    signal: 'registration-payment',
    location: 'Caja universitaria',
    description: 'Fecha límite para cubrir el pago de inscripción.',
  },
  {
    id: 'CAL-EVT-006',
    title: 'Asueto',
    date: toDateKey(addDays(today, 10)),
    start: '00:00',
    end: '23:59',
    category: 'receso',
    signal: 'holiday',
    location: 'Campus',
    description: 'Suspensión de actividades académicas.',
  },
]
