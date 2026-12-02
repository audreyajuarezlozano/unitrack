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
/** Clave (código) de cada electiva en la oferta de la universidad. Deportes y Minor no traen clave en el archivo. */
export const ELECTIVE_CODES: Record<string, string> = {
  'Taller de apreciación artística': 'TACL0402', 'Taller de pintura principiante': 'TACL0460', 'Taller de pintura avanzado': 'TACL0459',
  'Taller de creación literaria': 'TCUG0404', 'Cine': 'TACL0417', 'Taller de apreciación musical': 'TACL0404', 'Taller de salsa para principiantes': 'TACL0468',
  'Fotografía artística básica': 'TACL0443', 'Canto básico': 'TACL0414', 'Hip Hop': 'TACL0447', 'Taller de danza': 'TACL0487', 'Guitarra básica': 'TACL0445',
  'Visitas culturales': 'TCUG0410', 'Taller de piano': 'TACL0457', 'Compañía de teatro': 'TACL0418', 'Compañía de coro': 'TACL0418', 'Compañía de música': 'TACL0418', 'Compañía de danza': 'TACL0418',
  'Nutrición y salud': 'ISLD1402', 'Hombre y expresión artística': 'ISOC1408', 'Identidad y cultura': 'ISOC1409', 'Geopolítica del siglo XXI': 'ISOC1402',
  'Finanzas personales': 'IFIN1401', 'Principios de economía y finanzas': 'IFIN1402', 'Sustainable human development': 'ISOC1411', 'Wellbeing': 'ISLD1401',
  'Introduction to artificial intelligence': 'ITEC1401', 'Ciudades inteligentes': 'ISOC1403', 'Proyecto social': 'ISOC1412',
  'Creación de imagen y estilo personal': 'EACL0406', 'Inteligencia emocional': 'ECUG0409', 'Diálogo entre religión y mundo actual': 'EFEA0402',
  'Administración de proyectos de responsabilidad social': 'ELDR0401', 'Formación de equipos de trabajo y liderazgo comprometido': 'ELDR0406', 'Business Model Innovation': 'ELDR0410',
  'La empresa a través del método del caso': 'ELDR0411', 'Liderando proyectos creativos': 'ELDR0413', 'Manejo de conflictos y toma de decisiones': 'ELDR0416',
  'Oratoria y comunicación política': 'ELDR0418', 'Pensamiento crítico y creativo': 'ELDR0419', 'Proyecto CULMEN': 'ELDR0424', 'Proyecto deportivo de impacto económico y social': 'ELDR0425',
  'Seminario de argumentación y negociación': 'ELDR0426', 'Sinergia gubernamental': 'ELDR0427', 'Solución creativa de problemas': 'ELDR0428', 'Visión, mentalidad y liderazgo': 'ELDR0430',
}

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

/* ── Materias de cada carrera (Plan de referencia 2025) ──── */
/** Una electiva Minor: cada carrera tiene cuatro, de 6 créditos. */
const minor = (n: number, semester: number): CourseDef => slot(`minor-${n}`, 'minor', 6, semester, 'profesional')
const regional = (letter: 'a' | 'b', credits: number, semester: number): CourseDef => ({ id: `regional-${letter}`, name: `Regional ${letter.toUpperCase()}`, credits, block: 'profesional', recommendedSemester: semester })

const DISENO_MULTIMEDIA: CourseDef[] = [
  course('CMP1401', 'Dibujo vectorial', 4.5, 1), course('DIS1402', 'Morfología', 7.5, 1), course('DIS1401', 'Color', 6, 1), course('ANM1401', 'Fundamentos y técnicas de animación', 6, 1), course('CUL1411', 'Formación universitaria A', 3, 1), course('DIB1401', 'Principios de dibujo', 7.5, 1), course('HIS1401', 'Historia del diseño', 6, 1),
  course('DIS1407', 'Tipografía', 6, 2), course('DIS1404', 'Fundamentos del diseño', 7.5, 2), course('FOT1401', 'Principios de fotografía', 6, 2), course('LIT1403', 'Elementos de semiótica para el diseño', 6, 2), course('DIB1407', 'Dibujo analítico', 7.5, 2), course('MUL1401', 'Narrativa audiovisual y guionismo', 4.5, 2),
  course('MUL2402', 'Diseño Ed. para medios digitales', 4.5, 3), course('ANM1402', 'Animación 3D I', 6, 3), course('CMP2404', 'Producción y retoque de imagen', 4.5, 3), course('DIB2401', 'Storyboard', 4.5, 3), course('ANM3402', 'Animación 2D I', 6, 3), course('MUL2401', 'Audio digital', 4.5, 3), course('DIS3422', 'Pensamiento creativo', 4.5, 3), course('CUL1412', 'Formación universitaria B', 3, 3),
  course('ANM2403', 'Animación 3D II', 6, 4), course('CMP3403', 'Programación multimedia I', 4.5, 4), course('DIB2409', 'Concept Art: personajes y escenarios', 6, 4), course('MUL3403', 'Fundamentos de interactividad UX', 4.5, 4), course('CMP2408', 'Video digital', 4.5, 4), course('DIS3421', 'Visualización de datos', 4.5, 4),
  course('INT3409', 'Practicum I: diseño multimedia', 6, 5), course('MER3401', 'Diseño y mercadotecnia', 6, 5), course('CMP3405', 'Programación multimedia II', 4.5, 5), course('MUL3401', 'Diseño de estilo audiovisual', 4.5, 5), course('CMP3401', 'Motion Graphics y efectos visuales', 6, 5), minor(1, 5),
  course('MUL3402', 'Diseño y programación web I', 4.5, 6), course('ADM3409', 'Administración de proyectos de diseño', 6, 6), course('MUL3405', 'Diseño de interfaces UI', 4.5, 6), regional('a', 6, 6), course('MUL3404', 'Producción audiovisual y multimedia', 6, 6), minor(2, 6),
  course('INT4449', 'Practicum II: diseño multimedia', 6, 7), course('MUL4402', 'Diseño y programación web II', 4.5, 7), course('INV4402', 'Seminario de investigación en diseño I', 6, 7), regional('b', 6, 7), course('MUL4401', 'Diseño para dispositivos móviles', 4.5, 7), minor(3, 7),
  course('INT4450', 'Practicum III: diseño multimedia', 6, 8), course('DER4412', 'Aspectos legales del diseño', 6, 8), course('MUL4403', 'Diseño AR y VR', 6, 8), course('INV4403', 'Seminario de investigación en diseño II', 7.5, 8), course('DIS4401', 'Tendencias del diseño', 6, 8), minor(4, 8),
]

const DISENO_GRAFICO: CourseDef[] = [
  course('DIB1402', 'Dibujo geométrico', 4.5, 1), course('DIS1402', 'Morfología', 7.5, 1), course('DIS1401', 'Color', 6, 1), course('CMP1401', 'Dibujo vectorial', 4.5, 1), course('DIS1403', 'Caligrafía', 6, 1), course('DIB1401', 'Principios de dibujo', 7.5, 1), course('CUL1411', 'Formación universitaria A', 3, 1),
  course('DIS1407', 'Tipografía', 6, 2), course('DIS1404', 'Fundamentos del diseño', 7.5, 2), course('FOT1401', 'Principios de fotografía', 6, 2), course('LIT1403', 'Elementos de semiótica para el diseño', 6, 2), course('DIB1407', 'Dibujo analítico', 7.5, 2),
  course('DIS2406', 'Proyectos de comunicación visual', 7.5, 3), course('CMP2404', 'Producción y retoque de imagen', 4.5, 3), course('DIS2401', 'Composición tipográfica', 6, 3), course('HIS1401', 'Historia del diseño', 6, 3), course('DIB2404', 'Dibujo experimental', 6, 3), course('CUL1412', 'Formación universitaria B', 3, 3),
  course('DIS2411', 'Ilustración', 6, 4), course('DIS2413', 'Proyectos de identidad visual y marca', 7.5, 4), course('CMP2406', 'Edición de imagen', 4.5, 4), regional('a', 6, 4), course('DIS4401', 'Tendencias del diseño', 6, 4),
  course('FOT2402', 'Producción fotográfica', 6, 5), course('DIS3404', 'Exploración tipográfica', 6, 5), course('DIS3401', 'Envase y empaque', 6, 5), course('INT3408', 'Prácticum I', 7.5, 5), course('MER3401', 'Diseño y mercadotecnia', 6, 5), minor(1, 5),
  course('DIS3416', 'Proyectos de diseño editorial', 7.5, 6), course('DIS3413', 'Embalaje y distribución', 6, 6), course('ADM3409', 'Administración de proyectos de diseño', 6, 6), course('DIS3418', 'Sistemas de reproducción', 6, 6), minor(2, 6),
  course('INT4447', 'Prácticum II', 7.5, 7), course('INV4402', 'Seminario de investigación I', 6, 7), course('DIS4405', 'Proyectos de diseño y publicidad', 7.5, 7), course('DIS4404', 'Diseño de la información', 6, 7), minor(3, 7),
  course('INT4448', 'Prácticum III', 7.5, 8), course('DER4412', 'Aspectos legales del diseño', 6, 8), regional('b', 6, 8), course('INV4403', 'Seminario de investigación II', 7.5, 8), minor(4, 8),
]

const DISENO_INDUSTRIAL: CourseDef[] = [
  course('DIB1402', 'Dibujo geométrico', 4.5, 1), course('DIS1402', 'Morfología', 7.5, 1), course('DIS1401', 'Color', 6, 1), course('DIB1406', 'Aplicaciones creativas', 4.5, 1), course('HIS1401', 'Historia del diseño', 6, 1), course('DIB1401', 'Principios de dibujo', 7.5, 1), course('CUL1411', 'Formación universitaria A', 3, 1),
  course('DIB1412', 'Dibujo técnico de producto', 4.5, 2), course('DIS1404', 'Fundamentos del diseño', 7.5, 2), course('FOT1401', 'Principios de fotografía', 6, 2), course('LIT1403', 'Elementos de semiótica para el diseño', 6, 2), course('DIB1407', 'Dibujo analítico', 7.5, 2), course('DIS1406', 'Taller de modelos y experimentación', 4.5, 2),
  course('DIS2407', 'Proyectos I', 7.5, 3), course('DIB2405', 'Dibujo técnico y modelado digital', 7.5, 3), course('DIS2405', 'Maderas', 6, 3), course('DIS2403', 'Física para el diseño', 4.5, 3), course('DIB2403', 'Dibujo de producto I', 4.5, 3), course('FOT2401', 'Fotografía de producto y moda', 6, 3), course('CUL1412', 'Formación universitaria B', 3, 3),
  course('DIS2410', 'Ergonomía para el diseño', 4.5, 4), course('DIS2408', 'Proyectos II', 7.5, 4), course('DIB2411', 'Dibujo técnico digital y mecanismos', 6, 4), course('DIB2410', 'Dibujo de producto II', 4.5, 4), course('DIB2412', 'Modelado digital', 4.5, 4), course('DIS2412', 'Metales', 4.5, 4),
  course('DIS3405', 'Taller de nuevas tecnologías', 4.5, 5), course('DIS3406', 'Proyectos III', 7.5, 5), course('DIS3401', 'Envase y empaque', 6, 5), course('DIS3403', 'Etnografía', 6, 5), course('MER3401', 'Diseño y mercadotecnia', 6, 5), minor(1, 5),
  course('DIS4401', 'Tendencias del diseño', 6, 6), course('DIS3407', 'Proyectos IV', 7.5, 6), course('ADM3409', 'Administración de proyectos de diseño', 6, 6), course('DIS3402', 'Cerámica', 6, 6), course('DIS3415', 'Plásticos y bioplásticos', 4.5, 6), minor(2, 6),
  course('DIS3410', 'Diseño de experiencias', 6, 7), course('INT4446', 'Prácticum: diseño industrial', 7.5, 7), course('INV4402', 'Seminario de investigación I', 6, 7), course('DIS4406', 'Taller especializado I', 4.5, 7), course('DIS4403', 'Joyería', 4.5, 7), minor(3, 7),
  course('DER4412', 'Aspectos legales del diseño', 6, 8), course('DIS4407', 'Taller especializado II', 4.5, 8), course('INV4403', 'Seminario de investigación II', 7.5, 8), course('DIS4402', 'Portafolio', 4.5, 8), minor(4, 8),
]

const DISENO_MODAS: CourseDef[] = [
  course('DIB1402', 'Dibujo geométrico', 4.5, 1), course('DIS1402', 'Morfología', 7.5, 1), course('DIS1401', 'Color', 6, 1), course('MOD1402', 'Técnicas de confección', 4.5, 1), course('CMP1401', 'Dibujo vectorial', 4.5, 1), course('DIB1401', 'Principios de dibujo', 7.5, 1), course('MOD1401', 'Introducción a los estudios de la moda', 4.5, 1),
  course('DIS2404', 'Investigación para el diseño', 4.5, 2), course('DIS1404', 'Fundamentos del diseño', 7.5, 2), course('FOT1401', 'Principios de fotografía', 6, 2), course('MOD1403', 'Taller de patronaje 1', 6, 2), course('HIS1411', 'Historia de la moda', 4.5, 2), course('DIB1410', 'Dibujo de figurín', 6, 2),
  course('MOD2401', 'Tecnología de fibras y los textiles', 4.5, 3), course('DIS3422', 'Pensamiento creativo', 4.5, 3), course('DIS2402', 'Diseño de moda 1', 6, 3), course('MOD2403', 'Taller de patronaje 2', 7.5, 3), course('MOD2402', 'Herramientas digitales para la moda', 4.5, 3), course('CUL1411', 'Formación universitaria A', 3, 3), course('DIB2406', 'Ilustración de moda y textil', 4.5, 3),
  course('MOD2404', 'Textil 1', 4.5, 4), course('DIS2409', 'Diseño de moda 2', 6, 4), course('MOD2405', 'Patronaje digital', 6, 4), course('HIS2410', 'Moda, cultura y contexto', 4.5, 4), course('MOD2407', 'Tendencias', 4.5, 4), course('MOD2406', 'Estilismo de moda', 4.5, 4), course('CUL1412', 'Formación universitaria B', 3, 4),
  course('MER3401', 'Diseño y mercadotecnia', 6, 5), course('FOT2401', 'Fotografía de producto y moda', 6, 5), course('MOD3401', 'Moda experimental y sustentable', 4.5, 5), course('HIS3404', 'Sistema de la moda y estudios visuales', 4.5, 5), course('DIB3402', 'Dibujo digital 3D', 4.5, 5), minor(1, 5),
  course('ADM3409', 'Administración de proyectos de diseño', 6, 6), course('DIS3412', 'Editorial y periodismo de moda', 4.5, 6), course('INT3407', 'Prácticum I', 6, 6), regional('a', 4.5, 6), course('COM3404', 'Estrategia visual de marca de moda', 6, 6), minor(2, 6),
  course('INV4402', 'Seminario de investigación I', 6, 7), course('INT4444', 'Prácticum II', 6, 7), course('MOD4403', 'E-commerce y negocio de moda', 4.5, 7), course('MOD4401', 'Diseño de accesorios', 4.5, 7), course('MOD4402', 'Diseño de calzado', 4.5, 7), minor(3, 7),
  course('INV4403', 'Seminario de investigación II', 7.5, 8), course('DER4412', 'Aspectos legales del diseño', 6, 8), regional('b', 4.5, 8), course('DIS4402', 'Portafolio', 4.5, 8), course('MOD4407', 'Producción de eventos de moda', 4.5, 8), minor(4, 8),
]

/* ── Tronco común y electivas: mismas materias en todos los planes, pero cada carrera las coloca en su semestre ── */
interface CommonSemesters {
  hum1401: number; ldr1401: number; hum1402: number; emp1401: number; hum1403: number; ldr2401: number
  hum1404: number; emp1402: number; soc3401: number; hum1405: number
  taller: [number, number, number]
  inter: [number, number, number]
  anahuac: [number, number]
}

function commonCourses(at: CommonSemesters): CourseDef[] {
  return [
    // Bloque Anáhuac
    course('HUM1401', 'Ser universitario', 6, at.hum1401, 'anahuac'),
    course('LDR1401', 'Liderazgo y desarrollo personal', 6, at.ldr1401, 'anahuac', true),
    course('HUM1402', 'Antropología fundamental', 6, at.hum1402, 'anahuac'),
    course('HUM1403', 'Persona y trascendencia', 6, at.hum1403, 'anahuac'),
    course('LDR2401', 'Liderazgo y equipos de alto desempeño', 3, at.ldr2401, 'anahuac', true),
    course('HUM1404', 'Ética', 9, at.hum1404, 'anahuac'),
    course('HUM1405', 'Humanismo clásico y contemporáneo', 6, at.hum1405, 'anahuac'),
    // Bloque Interdisciplinario: emprendimiento y responsabilidad social
    course('EMP1401', 'Habilidades de emprendimiento', 3, at.emp1401, 'interdisciplinario', true),
    course('EMP1402', 'Emprendimiento e innovación', 6, at.emp1402, 'interdisciplinario', true),
    course('SOC3401', 'Responsabilidad social y sustentabilidad', 6, at.soc3401, 'interdisciplinario'),
    // Electivas
    ...at.taller.map((semester, index) => slot(`taller-${index + 1}`, 'taller', 3, semester, 'interdisciplinario')),
    ...at.inter.map((semester, index) => slot(`inter-${index + 1}`, 'interdisciplinaria', 6, semester, 'interdisciplinario')),
    ...at.anahuac.map((semester, index) => slot(`anahuac-${index + 1}`, 'anahuac', 6, semester, 'anahuac')),
  ]
}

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
  // Otras carreras (deducidas de los nombres: I → II → III, patronaje 1 → 2, Prácticum I → II)
  int4447: ['int3408'],
  int4448: ['int4447'],
  dis2408: ['dis2407'],
  dis3406: ['dis2408'],
  dis3407: ['dis3406'],
  dib2410: ['dib2403'],
  dis4407: ['dis4406'],
  mod2403: ['mod1403'],
  dis2409: ['dis2402'],
  int4444: ['int3407'],
}

/** Cada carrera: sus materias profesionales y el semestre en que coloca el tronco común y las electivas. */
const CAREER_PLANS: Record<string, { courses: CourseDef[]; common: CommonSemesters }> = {
  'Diseño Multimedia': { courses: DISENO_MULTIMEDIA, common: { hum1401: 1, ldr1401: 1, hum1402: 2, emp1401: 3, hum1403: 3, ldr2401: 3, hum1404: 4, emp1402: 4, soc3401: 5, hum1405: 6, taller: [2, 2, 4], inter: [5, 6, 7], anahuac: [7, 8] } },
  'Diseño Gráfico': { courses: DISENO_GRAFICO, common: { hum1401: 1, ldr1401: 1, hum1402: 2, emp1401: 2, hum1403: 3, ldr2401: 3, hum1404: 4, emp1402: 4, soc3401: 6, hum1405: 6, taller: [2, 2, 3], inter: [3, 4, 5], anahuac: [5, 7] } },
  'Diseño Industrial': { courses: DISENO_INDUSTRIAL, common: { hum1401: 1, ldr1401: 1, hum1402: 2, emp1401: 3, hum1403: 3, ldr2401: 4, hum1404: 4, emp1402: 5, soc3401: 5, hum1405: 6, taller: [2, 2, 4], inter: [6, 7, 8], anahuac: [7, 8] } },
  'Diseño de Modas': { courses: DISENO_MODAS, common: { hum1401: 1, ldr1401: 1, hum1402: 2, emp1401: 2, hum1403: 3, ldr2401: 3, hum1404: 4, emp1402: 4, soc3401: 6, hum1405: 6, taller: [2, 2, 4], inter: [3, 5, 6], anahuac: [5, 7] } },
}

export const CAREERS = Object.keys(CAREER_PLANS)

/** Plan completo de una carrera, con cada materia en su semestre de referencia y sin cursar. */
export function buildPlan(career: string): Course[] | null {
  const plan = CAREER_PLANS[career]
  if (!plan) return null
  return [...plan.courses, ...commonCourses(plan.common)]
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
