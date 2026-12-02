/*
  Calendario escolar UAC · Periodo agosto–diciembre 2026 (archivo "calendario escolar UAC 2026-Semestral-Ago-V8.pdf").
  Para corregir o agregar una fecha basta editar la lista de abajo: cada línea es un tipo de evento y sus días.
  Formato de fechas: 'AAAA-MM-DD'. Un rango 'a..b' incluye todos los días entre las dos fechas.
*/
import { addDays, parseDateKey, toDateKey } from '../lib/dates'
import type { UniversityEvent } from '../types'
import { SIGNALS } from './signals'
import type { SignalId } from './signals'

export const SEMESTER_MONTHS = [
  { year: 2026, month: 7 },
  { year: 2026, month: 8 },
  { year: 2026, month: 9 },
  { year: 2026, month: 10 },
  { year: 2026, month: 11 },
]

export const SEMESTER_TITLE = 'Agosto – Diciembre 2026'
export const NEXT_PERIOD = {
  title: 'Periodo Enero – Junio 2027',
  items: [
    { label: 'Selección de cursos', value: '4 al 8 de enero' },
    { label: 'Inicio de cursos', value: '11 de enero' },
  ],
}

/** Cada elemento puede ser un día ('2026-08-10'), un rango con todos sus días ('2026-08-03..2026-08-07') o un rango sin fines de semana ('2026-08-03..2026-08-28 L-V'). */
const CALENDAR: Partial<Record<SignalId, string[]>> = {
  placement: ['2026-08-03..2026-08-07'],
  'career-change': ['2026-08-03..2026-08-07'],
  biu: ['2026-08-06'],
  'semester-start': ['2026-08-10'],
  'third-language': ['2026-08-10'],
  'course-adjustment': ['2026-08-11..2026-08-14'],
  'drop-no-effect': ['2026-08-14'],
  'service-talk': ['2026-08-17'],
  'service-interviews': ['2026-08-18..2026-08-22', '2026-08-24..2026-08-28'],
  'sufficiency-signup': ['2026-08-19..2026-08-21'],
  'tuition-payment': ['2026-08-27', '2026-09-15', '2026-10-01', '2026-10-29', '2026-11-19'],
  'service-docs': ['2026-08-31'],
  'minor-first': ['2026-08-31', '2026-09-01..2026-09-05', '2026-09-07..2026-09-11'],
  holiday: ['2026-09-16', '2026-11-02', '2026-11-16'],
  'drop-no-effect-paid': ['2026-09-18'],
  'first-evaluation': ['2026-09-21..2026-09-26'],
  'english-p11-end': ['2026-09-26'],
  'english-p12-signup': ['2026-09-28', '2026-09-29'],
  'new-student-docs': ['2026-09-29'],
  'english-p12-start': ['2026-09-30'],
  'sufficiency-exam': ['2026-10-16'],
  graduation: ['2026-10-26'],
  'excellence-award': ['2026-10-27'],
  'second-evaluation': ['2026-11-03..2026-11-07', '2026-11-09'],
  'drop-with-effect': ['2026-11-06'],
  'thesis-talk': ['2026-11-10..2026-11-12'],
  mobility: ['2026-11-20'],
  alumni: ['2026-11-23'],
  'minor-second': ['2026-11-23..2026-11-28', '2026-11-30', '2026-12-01..2026-12-04'],
  'last-class': ['2026-11-27'],
  'ordinary-exams': ['2026-11-30..2026-12-05', '2026-12-07', '2026-12-08'],
  transfer: ['2026-12-01..2026-12-12', '2026-12-14', '2026-12-15'],
  'extraordinary-signup': ['2026-12-08'],
  'grade-reports': ['2026-12-07..2026-12-10', '2026-12-14'],
  'extraordinary-exams': ['2026-12-10'],
  'registration-payment': ['2026-12-15'],
  'period-close': ['2026-12-15'],
  'early-load': ['2026-12-21', '2026-12-22'],
  vacations: ['2026-12-23..2026-12-26', '2026-12-28..2026-12-31'],
  'reentry-selection': ['2027-01-04..2027-01-08'],
}

function expand(item: string): string[] {
  const [range] = item.split(' ')
  const [from, to] = range.split('..')
  const start = parseDateKey(from)
  if (!start) return []
  if (!to) return [from]
  const end = parseDateKey(to)
  if (!end) return []
  const days: string[] = []
  for (let day = start; day <= end; day = addDays(day, 1)) {
    const weekday = day.getDay()
    if (item.endsWith('L-V') && (weekday === 0 || weekday === 6)) continue
    days.push(toDateKey(day))
  }
  return days
}

/** Un evento por día y por tipo, listo para las vistas de mes, semana y día. */
export function buildOfficialEvents(): UniversityEvent[] {
  const events: UniversityEvent[] = []
  for (const [signal, items] of Object.entries(CALENDAR) as [SignalId, string[]][]) {
    const def = SIGNALS[signal]
    if (!def) continue
    for (const date of items.flatMap(expand)) {
      events.push({
        id: `${signal}-${date}`,
        title: def.label,
        date,
        start: '00:00',
        end: '23:59',
        category: def.group === 'Días inhábiles' || signal === 'holiday' ? 'receso' : def.group === 'Trámites' || def.group === 'Fechas de pago' ? 'tramite' : def.group === 'Eventos' || def.group === 'Egresados' ? 'comunidad' : 'academico',
        signal,
        location: 'Calendario escolar UAC',
        description: `${def.group} · Calendario escolar UAC agosto–diciembre 2026.`,
      })
    }
  }
  return events
}
