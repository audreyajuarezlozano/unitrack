/* Filtros del calendario pensados en lo que el estudiante busca: pagos, vacaciones, trámites, exámenes… */
import { SIGNALS, SIGNAL_ORDER } from './signals'
import type { SignalId } from './signals'

export interface FilterOption {
  /** 'grupo:pagos' o 'tipo:holiday' */
  key: string
  label: string
  /** Texto extra para que la búsqueda también encuentre sinónimos. */
  keywords: string
  signals: SignalId[]
  kind: 'grupo' | 'tipo'
}

const GROUPS: { id: string; label: string; keywords: string; signals: SignalId[] }[] = [
  { id: 'pagos', label: 'Pagos', keywords: 'pago colegiatura inscripción dinero costo carga anticipada', signals: ['registration-payment', 'tuition-payment', 'early-load'] },
  { id: 'vacaciones', label: 'Vacaciones y asuetos', keywords: 'vacaciones descanso asueto feriado navidad día libre inhábil', signals: ['vacations', 'holiday'] },
  { id: 'cursos', label: 'Selección y ajuste de cursos', keywords: 'inscripción reingreso materias ajuste selección inicio semestre', signals: ['reentry-selection', 'course-adjustment', 'semester-start', 'sufficiency-signup', 'extraordinary-signup', 'english-p12-signup'] },
  { id: 'tramites', label: 'Trámites y bajas', keywords: 'baja materias cambio de carrera movilidad transferencia documentos minor cierre de periodo', signals: ['drop-no-effect', 'drop-no-effect-paid', 'drop-with-effect', 'career-change', 'mobility', 'transfer', 'period-close', 'minor-first', 'minor-second', 'new-student-docs'] },
  { id: 'examenes', label: 'Exámenes y evaluaciones', keywords: 'exámenes parciales finales ordinarios extraordinarios suficiencia calificaciones actas', signals: ['first-evaluation', 'second-evaluation', 'ordinary-exams', 'grade-reports', 'extraordinary-exams', 'sufficiency-exam', 'ceneval', 'third-language', 'placement', 'last-class'] },
  { id: 'servicio', label: 'Servicio social y titulación', keywords: 'servicio social titulación pláticas entrevistas vacantes', signals: ['service-talk', 'service-interviews', 'service-docs', 'thesis-talk'] },
  { id: 'ingles', label: 'Inglés', keywords: 'idiomas inglés periodo 11 12', signals: ['english-p11-end', 'english-p12-signup', 'english-p12-start', 'third-language', 'placement'] },
  { id: 'eventos', label: 'Eventos y graduación', keywords: 'graduación premio excelencia egresados BIU ceremonia', signals: ['graduation', 'excellence-award', 'biu', 'alumni'] },
]

export const FILTER_OPTIONS: FilterOption[] = [
  ...GROUPS.map((group) => ({ key: `grupo:${group.id}`, label: group.label, keywords: group.keywords, signals: group.signals, kind: 'grupo' as const })),
  ...SIGNAL_ORDER.map((signal) => ({ key: `tipo:${signal}`, label: SIGNALS[signal].label, keywords: SIGNALS[signal].group, signals: [signal], kind: 'tipo' as const })),
]

export const findFilter = (key: string) => FILTER_OPTIONS.find((option) => option.key === key)

const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function searchFilters(query: string): FilterOption[] {
  const words = plain(query).split(/\s+/).filter(Boolean)
  if (!words.length) return FILTER_OPTIONS
  return FILTER_OPTIONS.filter((option) => {
    const text = plain(`${option.label} ${option.keywords}`)
    return words.every((word) => text.includes(word))
  })
}

/** Junta días seguidos en rangos: ['2026-08-03','2026-08-04'] → [{from, to}] */
export function groupRanges(dates: string[]): { from: string; to: string }[] {
  const sorted = [...new Set(dates)].sort()
  const ranges: { from: string; to: string }[] = []
  for (const date of sorted) {
    const last = ranges[ranges.length - 1]
    if (last) {
      const next = new Date(`${last.to}T00:00:00`)
      next.setDate(next.getDate() + 1)
      const key = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`
      if (key === date) { last.to = date; continue }
    }
    ranges.push({ from: date, to: date })
  }
  return ranges
}
