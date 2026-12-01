import type { Course, UniversityEvent } from './types'

export const CAREERS = ['Diseño Multimedia'] as const

export const SCHOLARSHIP_OPTIONS = [
  'Sin beca',
  'Académica',
  'Deportiva',
  'Artística',
  'Convenio',
] as const

/**
 * Plan académico de referencia para la experiencia UniTrack.
 * ni se conectan con los sistemas de la Universidad Anáhuac.
 */
export const EXAMPLE_PLAN: Course[] = [
  { id: 'dm-101', name: 'Fundamentos del diseño', credits: 6, semester: 1, plannedSemester: 1, status: 'cursada', selected: true },
  { id: 'dm-102', name: 'Dibujo y representación', credits: 6, semester: 1, plannedSemester: 1, status: 'cursada', selected: true },
  { id: 'dm-103', name: 'Cultura visual', credits: 5, semester: 1, plannedSemester: 1, status: 'cursada', selected: true },
  { id: 'dm-201', name: 'Diseño digital', credits: 6, semester: 2, plannedSemester: 2, status: 'cursada', selected: true },
  { id: 'dm-202', name: 'Tipografía', credits: 5, semester: 2, plannedSemester: 2, status: 'cursada', selected: true },
  { id: 'dm-203', name: 'Narrativa audiovisual', credits: 6, semester: 2, plannedSemester: 2, status: 'cursada', selected: true },
  { id: 'dm-301', name: 'Animación I', credits: 6, semester: 3, plannedSemester: 3, status: 'cursada', selected: true },
  { id: 'dm-302', name: 'Fotografía digital', credits: 5, semester: 3, plannedSemester: 3, status: 'cursada', selected: true },
  { id: 'dm-303', name: 'Diseño de interacción', credits: 6, semester: 3, plannedSemester: 3, status: 'cursada', selected: true },
  { id: 'dm-401', name: 'Animación II', credits: 6, semester: 4, plannedSemester: 4, status: 'en-curso', selected: true },
  { id: 'dm-402', name: 'Experiencia de usuario', credits: 6, semester: 4, plannedSemester: 4, status: 'en-curso', selected: true },
  { id: 'dm-403', name: 'Producción sonora', credits: 5, semester: 4, plannedSemester: 4, status: 'en-curso', selected: true },
  { id: 'dm-501', name: 'Modelado 3D', credits: 6, semester: 5, plannedSemester: 5, status: 'pendiente', selected: false },
  { id: 'dm-502', name: 'Diseño de información', credits: 5, semester: 5, plannedSemester: 5, status: 'pendiente', selected: false },
  { id: 'dm-503', name: 'Guion transmedia', credits: 6, semester: 5, plannedSemester: 5, status: 'pendiente', selected: false },
  { id: 'dm-601', name: 'Realidad extendida', credits: 6, semester: 6, plannedSemester: 6, status: 'pendiente', selected: false },
  { id: 'dm-602', name: 'Diseño de videojuegos', credits: 6, semester: 6, plannedSemester: 6, status: 'pendiente', selected: false },
  { id: 'opt-fotografia', name: 'Fotografía', credits: 4, semester: 6, plannedSemester: 6, status: 'pendiente', selected: false, kind: 'taller', optionGroup: 'taller-artistico' },
  { id: 'opt-cine', name: 'Cine', credits: 4, semester: 6, plannedSemester: 6, status: 'pendiente', selected: false, kind: 'taller', optionGroup: 'taller-artistico' },
  { id: 'opt-pintura', name: 'Pintura', credits: 4, semester: 6, plannedSemester: 6, status: 'pendiente', selected: false, kind: 'taller', optionGroup: 'taller-artistico' },
  { id: 'dm-701', name: 'Proyecto multimedia I', credits: 8, semester: 7, plannedSemester: 7, status: 'pendiente', selected: false },
  { id: 'dm-702', name: 'Emprendimiento creativo', credits: 5, semester: 7, plannedSemester: 7, status: 'pendiente', selected: false },
  { id: 'dm-801', name: 'Proyecto multimedia II', credits: 8, semester: 8, plannedSemester: 8, status: 'pendiente', selected: false },
  { id: 'dm-802', name: 'Portafolio profesional', credits: 5, semester: 8, plannedSemester: 8, status: 'pendiente', selected: false },
]

export function createExamplePlan(): Course[] {
  return EXAMPLE_PLAN.map((course) => ({ ...course }))
}

export function getDefaultPlan(career: string): Course[] | null {
  return career.trim().toLocaleLowerCase('es-MX') === 'diseño multimedia'
    ? createExamplePlan()
    : null
}

export const UNIVERSITY_EVENTS: UniversityEvent[] = [
  { id: 'evt-1', title: 'Periodo de evaluación parcial', date: '2026-11-11', start: '08:00', end: '18:00', category: 'academico', location: 'Campus', description: 'Periodo de evaluaciones parciales.' },
  { id: 'evt-2', title: 'Taller de elaboración de CV', date: '2026-11-12', start: '11:00', end: '12:30', category: 'comunidad', location: 'Sala de innovación', description: 'Taller de empleabilidad para estudiantes.' },
  { id: 'evt-3', title: 'Fecha límite de trámite de beca', date: '2026-11-16', start: '09:00', end: '17:00', category: 'tramite', location: 'Servicios escolares', description: 'Fecha límite para el trámite de beca.' },
  { id: 'evt-4', title: 'Muestra universitaria de cortometrajes', date: '2026-11-20', start: '17:00', end: '20:00', category: 'comunidad', location: 'Auditorio', description: 'Proyección de proyectos estudiantiles.' },
  { id: 'evt-5', title: 'Asesoría de cierre de semestre', date: '2026-11-25', start: '13:00', end: '14:00', category: 'academico', location: 'Aula B-204', description: 'Sesión de acompañamiento académico.' },
  { id: 'evt-6', title: 'Receso académico', date: '2026-12-18', start: '00:00', end: '23:59', category: 'receso', location: 'Campus', description: 'Inicio del receso académico.' },
]
