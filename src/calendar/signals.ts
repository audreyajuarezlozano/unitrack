/*
  Señalética del calendario escolar de la Anáhuac (archivo "Frame 1.svg").
  Cada tipo de evento tiene un nombre, un color y una forma. El orden de esta lista
  define cuál símbolo se muestra primero cuando varios eventos caen el mismo día.
*/
export type SignalShape =
  | 'circle' | 'circle-solid' | 'square' | 'square-solid' | 'diamond' | 'triangle' | 'star'
  | 'hexagon' | 'hexagon-solid' | 'document' | 'striped' | 'arrows' | 'cap' | 'dashed'

export type SignalGroup = 'Clases' | 'Exámenes' | 'Trámites' | 'Titulación' | 'Eventos' | 'Verano / Idiomas' | 'Fechas de pago' | 'Días inhábiles' | 'Egresados'

export interface SignalDef {
  label: string
  group: SignalGroup
  color: string
  shape: SignalShape
}

export const SIGNALS = {
  vacations: { label: 'Vacaciones de navidad y fin de año', group: 'Días inhábiles', color: '#C43553', shape: 'striped' },
  holiday: { label: 'Asueto', group: 'Clases', color: '#AFD569', shape: 'striped' },
  'semester-start': { label: 'Inicio del semestre agosto–diciembre 2026', group: 'Clases', color: '#6CC24A', shape: 'circle' },
  'last-class': { label: 'Último día de clases del periodo', group: 'Clases', color: '#DE3636', shape: 'square-solid' },
  'reentry-selection': { label: 'Selección de cursos para alumnos de reingreso', group: 'Clases', color: '#ECCE3A', shape: 'circle' },
  'course-adjustment': { label: 'Ajuste en selección de cursos en el SIU', group: 'Clases', color: '#4CBFF5', shape: 'circle' },
  graduation: { label: 'Ceremonia de graduación', group: 'Eventos', color: '#F1652B', shape: 'star' },
  'excellence-award': { label: 'Entrega de premio a la excelencia académica', group: 'Eventos', color: '#F5D94C', shape: 'star' },
  biu: { label: 'BIU', group: 'Eventos', color: '#EE4B3C', shape: 'circle-solid' },
  'registration-payment': { label: 'Fecha límite de pago de inscripción', group: 'Fechas de pago', color: '#00AC4E', shape: 'diamond' },
  'tuition-payment': { label: 'Fecha límite de pago de colegiatura', group: 'Fechas de pago', color: '#FECD2D', shape: 'diamond' },
  'early-load': { label: 'Carga anticipada 202710', group: 'Fechas de pago', color: '#00BFF3', shape: 'diamond' },
  'first-evaluation': { label: 'Periodo para la primera evaluación parcial', group: 'Exámenes', color: '#9BCAE4', shape: 'triangle' },
  'second-evaluation': { label: 'Periodo para la segunda evaluación parcial', group: 'Exámenes', color: '#BECD82', shape: 'triangle' },
  'ordinary-exams': { label: 'Periodo de exámenes ordinarios', group: 'Exámenes', color: '#1DA34A', shape: 'triangle' },
  'grade-reports': { label: 'Entrega de reportes y actas finales', group: 'Exámenes', color: '#00BFF3', shape: 'triangle' },
  ceneval: { label: 'Examen CENEVAL', group: 'Exámenes', color: '#0D80C4', shape: 'triangle' },
  'third-language': { label: 'Examen de tercer idioma', group: 'Exámenes', color: '#526746', shape: 'triangle' },
  placement: { label: 'Exámenes Placement test', group: 'Exámenes', color: '#112F52', shape: 'triangle' },
  'sufficiency-signup': { label: 'Inscripción y registro de materias tipo Suficiencia Académica en SIU', group: 'Exámenes', color: '#9ECD56', shape: 'triangle' },
  'sufficiency-exam': { label: 'Presentación de exámenes tipo Suficiencia Académica', group: 'Exámenes', color: '#EE4B3C', shape: 'square' },
  'extraordinary-signup': { label: 'Inscripción y registro de materias para exámenes extraordinarios en SIU', group: 'Exámenes', color: '#11C3F4', shape: 'square' },
  'extraordinary-exams': { label: 'Exámenes extraordinarios', group: 'Exámenes', color: '#EE4B3C', shape: 'diamond' },
  'career-change': { label: 'Trámite de cambio de carrera', group: 'Trámites', color: '#00BFF3', shape: 'dashed' },
  mobility: { label: 'Límite de solicitud de movilidad', group: 'Trámites', color: '#EE4B3C', shape: 'arrows' },
  transfer: { label: 'Trámite de transferencia', group: 'Trámites', color: '#00AC4E', shape: 'arrows' },
  'period-close': { label: 'Proceso de cierre de periodo', group: 'Trámites', color: '#EE4B3C', shape: 'document' },
  'drop-no-effect': { label: 'Fecha límite para solicitar baja de materias sin efectos académicos y económicos', group: 'Trámites', color: '#00B9DF', shape: 'document' },
  'drop-no-effect-paid': { label: 'Fecha límite para solicitar baja de materias sin efectos académicos con pago', group: 'Trámites', color: '#75797C', shape: 'document' },
  'drop-with-effect': { label: 'Fecha límite para solicitar baja de materias con efectos académicos (OU) y con pago', group: 'Trámites', color: '#2489CB', shape: 'document' },
  'minor-first': { label: 'Primera elección / modificación Minor', group: 'Trámites', color: '#FDD554', shape: 'document' },
  'minor-second': { label: 'Segunda elección / modificación Minor', group: 'Trámites', color: '#B65EA6', shape: 'document' },
  'new-student-docs': { label: 'Fecha límite para entrega de documentos. Alumnos nuevo ingreso', group: 'Trámites', color: '#221F21', shape: 'document' },
  'thesis-talk': { label: 'Plática de titulación', group: 'Titulación', color: '#FFA6CE', shape: 'hexagon-solid' },
  'service-talk': { label: 'Pláticas de servicio social', group: 'Titulación', color: '#A73572', shape: 'hexagon-solid' },
  'service-interviews': { label: 'Periodo de entrevistas y postulación a vacantes del Servicio', group: 'Titulación', color: '#00B9DF', shape: 'hexagon' },
  'service-docs': { label: 'Fecha límite de entrega de documentos de inicio del Servicio', group: 'Titulación', color: '#00AC4E', shape: 'hexagon' },
  'english-p11-end': { label: 'Fin del P. 11 Inglés', group: 'Verano / Idiomas', color: '#F1652B', shape: 'circle' },
  'english-p12-signup': { label: 'Inscripción y registro de materias de Inglés P. 12, en SIU', group: 'Verano / Idiomas', color: '#F1652B', shape: 'circle-solid' },
  'english-p12-start': { label: 'Inicio del P. 12 Inglés', group: 'Verano / Idiomas', color: '#F1652B', shape: 'triangle' },
  alumni: { label: 'Proud to be egresado Anáhuac', group: 'Egresados', color: '#F15C22', shape: 'cap' },
} as const satisfies Record<string, SignalDef>

export type SignalId = keyof typeof SIGNALS

export const SIGNAL_ORDER = Object.keys(SIGNALS) as SignalId[]

export const SIGNAL_GROUPS: SignalGroup[] = ['Clases', 'Exámenes', 'Trámites', 'Titulación', 'Eventos', 'Verano / Idiomas', 'Fechas de pago', 'Días inhábiles', 'Egresados']

export const isSignalId = (value: string | undefined): value is SignalId => Boolean(value && value in SIGNALS)

/** Texto legible sobre el color del evento: negro o blanco según qué tan oscuro sea. */
export function inkOn(color: string): '#000' | '#fff' {
  const value = parseInt(color.slice(1), 16)
  const [r, g, b] = [(value >> 16) & 255, (value >> 8) & 255, value & 255]
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#000' : '#fff'
}
