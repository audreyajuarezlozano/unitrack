/*
  Plan de estudios 2025 · Diseño Multimedia (378 créditos).

  Cómo está organizado:
  - Bloque Profesional (282 cr.): materias de la carrera + 4 electivas profesionales (Minor).
    Cambian según la carrera del estudiante.
  - Bloque Interdisciplinario (42 cr.): 3 talleres, 3 electivas interdisciplinarias y 3 materias
    fijas de emprendimiento / responsabilidad social.
  - Bloque Anáhuac (54 cr.): materias de humanidades y liderazgo (fijas) + 2 electivas Anáhuac.
  - Las materias fijas del Interdisciplinario y del Anáhuac son tronco común: aparecen igual en todos los planes.
  - Las electivas son espacios que el alumno llena con una materia de un catálogo variable.

  Para agregar otra carrera: crear su lista de materias profesionales y registrarla en PLANS.
*/
import type { Block, Course, ElectiveKind } from '../types'

type CourseDef = Omit<Course, 'plannedSemester' | 'status' | 'prerequisites'>

const course = (code: string, name: string, credits: number, recommendedSemester: number, block: Block = 'profesional', leRoute = false): CourseDef =>
  ({ id: code.toLowerCase(), code, name, credits, block, recommendedSemester, ...(leRoute ? { leRoute } : {}) })

const slot = (id: string, kind: ElectiveKind, credits: number, recommendedSemester: number, block: Block): CourseDef =>
  ({ id, name: ELECTIVE_NAMES[kind], credits, block, recommendedSemester, elective: kind })

export const ELECTIVE_NAMES: Record<ElectiveKind, string> = {
  minor: 'Electiva profesional (Minor)',
  taller: 'Taller o actividad electiva',
  interdisciplinaria: 'Electiva interdisciplinaria',
  anahuac: 'Electiva Anáhuac',
}

/** Sugerencias para elegir electivas. El catálogo real cambia cada semestre: se agregan aquí o se escribe a mano. */
/* Catálogos tomados de "Oferta materias diversas UAC 202410". Minor no viene en ese archivo. */
export const ELECTIVE_CATALOG: Record<ElectiveKind, string[]> = {
  minor: [],
  taller: ['Taller de apreciación artística', 'Taller de pintura principiante', 'Taller de pintura avanzado', 'Taller de creación literaria', 'Cine', 'Taller de apreciación musical', 'Taller de salsa para principiantes', 'Fotografía artística básica', 'Canto básico', 'Hip Hop', 'Taller de danza', 'Guitarra básica', 'Visitas culturales', 'Taller de piano', 'Compañía de teatro', 'Compañía de coro', 'Compañía de música', 'Compañía de danza', 'Tocho femenil', 'Tocho bandera varonil', 'Baloncesto varonil', 'Baloncesto femenil', 'Soccer', 'Fútbol femenil', 'Fútbol bardas varonil', 'Voleibol femenil', 'Voleibol varonil', 'Fútbol americano', 'Grupo de animación', 'Tiro con arco', 'Tenis', 'Bádminton', 'Tenis de mesa', 'Atletismo', 'Halterofilia', 'Tae Kwon Do', 'Karate', 'Judo', 'Clínica de tenis', 'Voleibol', 'Basquetbol', 'Fútbol', 'Pádel', 'Escalada deportiva', 'Defensa personal', 'Cycle spinning', 'Golf', 'Acondicionamiento físico', 'Wake Board', 'Psicología deportiva'],
  interdisciplinaria: ['Ciudades inteligentes', 'Finanzas personales', 'Geopolítica del siglo XXI', 'Hombre y expresión artística', 'Identidad y cultura', 'Introduction to artificial intelligence', 'Nutrición y salud', 'Principios de economía y finanzas', 'Proyecto social', 'Sustainable human development', 'Wellbeing'],
  anahuac: ['Administración de proyectos de responsabilidad social', 'Business Model Innovation', 'Creación de imagen y estilo personal', 'Diálogo entre religión y mundo actual', 'Formación de equipos de trabajo y liderazgo comprometido', 'Inteligencia emocional', 'La empresa a través del método del caso', 'Liderando proyectos creativos', 'Manejo de conflictos y toma de decisiones', 'Oratoria y comunicación política', 'Pensamiento crítico y creativo', 'Proyecto CULMEN', 'Proyecto deportivo de impacto económico y social', 'Seminario de argumentación y negociación', 'Sinergia gubernamental', 'Solución creativa de problemas', 'Visión, mentalidad y liderazgo'],
}

/*
  Materias que tienen versión en inglés (según "Oferta materias diversas UAC 202410").
  Cada alumno debe cursar 5 materias en inglés; las de la carrera no cuentan porque no tienen esa versión.
*/
export const ENGLISH_REQUIRED = 5
export const ENGLISH_FIXED = ['hum1401', 'hum1402', 'hum1403', 'hum1405', 'ldr1401', 'ldr2401', 'emp1401', 'emp1402']
export const ENGLISH_ELECTIVES: Record<ElectiveKind, string[]> = {
  minor: [],
  taller: ['Cine', 'Taller de apreciación musical'],
  interdisciplinaria: ['Nutrición y salud', 'Finanzas personales', 'Principios de economía y finanzas', 'Sustainable human development', 'Wellbeing', 'Introduction to artificial intelligence'],
  anahuac: ['Creación de imagen y estilo personal', 'Inteligencia emocional', 'Business Model Innovation', 'Pensamiento crítico y creativo'],
}

/* ── Materias de la carrera: Diseño Multimedia ─────────── */
const DISENO_MULTIMEDIA: CourseDef[] = [
  // Semestre 1
  course('CMP1401', 'Dibujo vectorial', 4.5, 1),
  course('DIS1402', 'Morfología', 7.5, 1),
  course('DIS1401', 'Color', 6, 1),
  course('ANM1401', 'Fundamentos y técnicas de animación', 6, 1),
  course('CUL1411', 'Formación universitaria A', 3, 1),
  course('DIB1401', 'Principios de dibujo', 7.5, 1),
  course('HIS1401', 'Historia del diseño', 6, 1),
  // Semestre 2
  course('DIS1407', 'Tipografía', 6, 2),
  course('DIS1404', 'Fundamentos del diseño', 7.5, 2),
  course('FOT1401', 'Principios de fotografía', 6, 2),
  course('LIT1403', 'Elementos de semiótica para el diseño', 6, 2),
  course('DIB1407', 'Dibujo analítico', 7.5, 2),
  course('MUL1401', 'Narrativa audiovisual y guionismo', 4.5, 2),
  // Semestre 3
  course('MUL2402', 'Diseño Ed. para medios digitales', 4.5, 3),
  course('ANM1402', 'Animación 3D I', 6, 3),
  course('CMP2404', 'Producción y retoque de imagen', 4.5, 3),
  course('DIB2401', 'Storyboard', 4.5, 3),
  course('DIB2409', 'Concept Art: personajes y escenarios', 6, 3),
  course('MUL2401', 'Audio digital', 4.5, 3),
  course('DIS3422', 'Pensamiento creativo', 4.5, 3),
  course('CUL1412', 'Formación universitaria B', 3, 3),
  // Semestre 4
  course('ANM2403', 'Animación 3D II', 6, 4),
  course('ANM3402', 'Animación 2D I', 6, 4),
  course('CMP3403', 'Programación multimedia I', 4.5, 4),
  course('MUL3403', 'Fundamentos de interactividad UX', 4.5, 4),
  course('CMP2408', 'Video digital', 4.5, 4),
  course('DIS3421', 'Visualización de datos', 4.5, 4),
  // Semestre 5
  course('CMP3401', 'Motion Graphics y efectos visuales', 6, 5),
  course('CMP3405', 'Programación multimedia II', 4.5, 5),
  course('MER3401', 'Diseño y mercadotecnia', 6, 5),
  course('MUL3401', 'Diseño de estilo audiovisual', 4.5, 5),
  course('INT3409', 'Practicum I: diseño multimedia', 6, 5),
  slot('minor-1', 'minor', 6, 5, 'profesional'),
  // Semestre 6
  course('MUL3402', 'Diseño y programación web I', 4.5, 6),
  course('ADM3409', 'Administración de proyectos de diseño', 6, 6),
  course('MUL3405', 'Diseño de interfaces UI', 4.5, 6),
  { id: 'regional-a', name: 'Regional A', credits: 6, block: 'profesional', recommendedSemester: 6 },
  course('MUL3404', 'Producción audiovisual y multimedia', 6, 6),
  slot('minor-2', 'minor', 6, 6, 'profesional'),
  // Semestre 7
  course('MUL4401', 'Diseño para dispositivos móviles', 4.5, 7),
  course('MUL4402', 'Diseño y programación web II', 4.5, 7),
  course('INV4402', 'Seminario de investigación en diseño I', 6, 7),
  { id: 'regional-b', name: 'Regional B', credits: 6, block: 'profesional', recommendedSemester: 7 },
  course('INT4449', 'Practicum II: diseño multimedia', 6, 7),
  slot('minor-3', 'minor', 6, 7, 'profesional'),
  // Semestre 8
  course('DER4412', 'Aspectos legales del diseño', 6, 8),
  course('MUL4403', 'Diseño AR y VR', 6, 8),
  course('INV4403', 'Seminario de investigación en diseño II', 7.5, 8),
  course('INT4450', 'Practicum III: diseño multimedia', 6, 8),
  course('DIS4401', 'Tendencias del diseño', 6, 8),
  slot('minor-4', 'minor', 6, 8, 'profesional'),
]

/* ── Tronco común: igual en todos los planes ───────────── */
const TRONCO_COMUN: CourseDef[] = [
  // Bloque Anáhuac
  course('HUM1401', 'Ser universitario', 6, 1, 'anahuac'),
  course('LDR1401', 'Liderazgo y desarrollo personal', 6, 1, 'anahuac', true),
  course('HUM1402', 'Antropología fundamental', 6, 2, 'anahuac'),
  course('HUM1403', 'Persona y trascendencia', 6, 3, 'anahuac'),
  course('LDR2401', 'Liderazgo y equipos de alto desempeño', 3, 3, 'anahuac', true),
  course('HUM1404', 'Ética', 9, 4, 'anahuac'),
  course('HUM1405', 'Humanismo clásico y contemporáneo', 6, 6, 'anahuac'),
  // Bloque Interdisciplinario (emprendimiento y responsabilidad social)
  course('EMP1401', 'Habilidades de emprendimiento', 3, 3, 'interdisciplinario', true),
  course('EMP1402', 'Emprendimiento e innovación', 6, 4, 'interdisciplinario', true),
  course('SOC3401', 'Responsabilidad social y sustentabilidad', 6, 5, 'interdisciplinario'),
]

/* ── Electivas comunes a todos los planes ──────────────── */
const ELECTIVAS_COMUNES: CourseDef[] = [
  slot('taller-1', 'taller', 3, 2, 'interdisciplinario'),
  slot('taller-2', 'taller', 3, 2, 'interdisciplinario'),
  slot('taller-3', 'taller', 3, 4, 'interdisciplinario'),
  slot('inter-1', 'interdisciplinaria', 6, 5, 'interdisciplinario'),
  slot('inter-2', 'interdisciplinaria', 6, 6, 'interdisciplinario'),
  slot('inter-3', 'interdisciplinaria', 6, 7, 'interdisciplinario'),
  slot('anahuac-1', 'anahuac', 6, 7, 'anahuac'),
  slot('anahuac-2', 'anahuac', 6, 8, 'anahuac'),
]

/*
  Seriación: materia → materias que deben cursarse antes.
  OJO: por ahora se dedujo de los nombres (I → II, A → B, Practicum I → II → III) y de las
  cadenas de humanidades, liderazgo y emprendimiento. Hay que revisarla contra las líneas del
  plan oficial y completar lo que falte. Cada línea es independiente: se puede editar sin tocar nada más.
*/
export const SERIATION: Record<string, string[]> = {
  cul1412: ['cul1411'],
  anm2403: ['anm1402'],
  cmp3405: ['cmp3403'],
  mul4402: ['mul3402'],
  inv4403: ['inv4402'],
  int4449: ['int3409'],
  int4450: ['int4449'],
  'regional-b': ['regional-a'],
  hum1402: ['hum1401'],
  hum1403: ['hum1402'],
  hum1404: ['hum1402'],
  hum1405: ['hum1404'],
  soc3401: ['hum1404'],
  ldr2401: ['ldr1401'],
  emp1402: ['emp1401'],
}

/** Materias profesionales de cada carrera. Hoy solo existe Diseño Multimedia. */
const CAREER_COURSES: Record<string, CourseDef[]> = {
  'Diseño Multimedia': DISENO_MULTIMEDIA,
}

export const CAREERS = Object.keys(CAREER_COURSES)

/** Plan completo de una carrera, con cada materia en su semestre de referencia y sin cursar. */
export function buildPlan(career: string): Course[] | null {
  const careerCourses = CAREER_COURSES[career]
  if (!careerCourses) return null
  return [...careerCourses, ...TRONCO_COMUN, ...ELECTIVAS_COMUNES]
    .sort((a, b) => a.recommendedSemester - b.recommendedSemester)
    .map((def) => ({ ...def, plannedSemester: def.recommendedSemester, status: 'pendiente', prerequisites: SERIATION[def.id] ?? [] }))
}

/** Plan de ejemplo: lo anterior al semestre actual está cursado y el semestre actual, en curso. */
export function buildDemoPlan(career: string, currentSemester: number): Course[] | null {
  return buildPlan(career)?.map((item) => ({
    ...item,
    status: item.plannedSemester < currentSemester ? 'cursada' : item.plannedSemester === currentSemester ? 'en-curso' : 'pendiente',
  })) ?? null
}
