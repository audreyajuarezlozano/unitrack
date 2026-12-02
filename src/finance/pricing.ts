/*
  Costos del semestre. La universidad manda la tabla por correo antes de la carga de materias,
  así que el alumno escribe lo que recibe; lo que no ha confirmado se estima.
  Punto de partida: la tabla más reciente que se conoce (202660, agosto–diciembre 2026), lista «General».

  Reglas:
  - Cada crédito cuesta lo mismo durante el semestre; el verano usa el precio del semestre anterior.
  - La inscripción (pago inicial + trámites y servicios) se cobra aparte y la beca no se aplica sobre ella.
  - Lo que no está confirmado se proyecta con un aumento estimado por semestre.
*/

export interface PriceList {
  label: string
  perCredit: number
  /** Pago inicial a partir de 36 créditos. */
  enrollment: number
  /** Trámites y servicios. */
  services: number
}

type Tier = 'general' | 'lcb' | 'medicina'

export interface PriceTable {
  /** Clave de la universidad: 202560 = semestre que empieza en julio–agosto de 2025. */
  code: string
  /** Cuántos semestres han pasado desde la primera tabla (para promediar aunque falte alguna). */
  step: number
  label: string
  insurance: number
  lists: Record<Tier, PriceList>
}

const tier = (label: string, perCredit: number, enrollment: number, services: number): PriceList => ({ label, perCredit, enrollment, services })

/** Tablas de costos que la universidad ha mandado, de la más antigua a la más reciente. */
export const PRICE_HISTORY: PriceTable[] = [
  { code: '202410', step: 0, label: 'Enero–mayo 2024', insurance: 2800, lists: { general: tier('General', 1610, 16430, 1135), lcb: tier('LCB y Turismo', 1790, 18530, 1135), medicina: tier('Medicina', 1800, 19045, 1135) } },
  { code: '202460', step: 1, label: 'Agosto–diciembre 2024', insurance: 2900, lists: { general: tier('General', 1695, 17255, 1200), lcb: tier('LCB y Turismo', 1880, 19460, 1200), medicina: tier('Medicina', 1890, 20000, 1200) } },
  { code: '202510', step: 2, label: 'Enero–mayo 2025', insurance: 2900, lists: { general: tier('General', 1780, 18120, 1260), lcb: tier('LCB y Turismo/SAE', 1975, 20450, 1260), medicina: tier('Medicina', 1990, 21000, 1260) } },
  { code: '202560', step: 3, label: 'Julio–diciembre 2025', insurance: 3050, lists: { general: tier('General', 1870, 19000, 1330), lcb: tier('LCB y Turismo/SAE', 2075, 21500, 1330), medicina: tier('Medicina', 2090, 22050, 1330) } },
  { code: '202610', step: 4, label: 'Enero–mayo 2026', insurance: 3280, lists: { general: tier('General', 2010, 20425, 1430), lcb: tier('LCB y Turismo/SAE', 2230, 23115, 1430), medicina: tier('Medicina', 2250, 23705, 1430) } },
  { code: '202660', step: 5, label: 'Agosto–diciembre 2026', insurance: 3280, lists: { general: tier('General', 2010, 20425, 1430), lcb: tier('LCB y Turismo/SAE', 2230, 23115, 1430), medicina: tier('Medicina', 2250, 23705, 1430) } },
]

/** La tabla más reciente es el punto de partida de las estimaciones. */
export const LATEST_TABLE = PRICE_HISTORY[PRICE_HISTORY.length - 1]
export const PRICE_LISTS = LATEST_TABLE.lists
export const MEDICAL_INSURANCE = LATEST_TABLE.insurance

/** Aumento promedio del precio por crédito, por semestre, entre la primera y la última tabla (General). */
export const HISTORIC_GROWTH = ((LATEST_TABLE.lists.general.perCredit / PRICE_HISTORY[0].lists.general.perCredit) ** (1 / (LATEST_TABLE.step - PRICE_HISTORY[0].step)) - 1) * 100
export const DEFAULT_GROWTH = Math.round(HISTORIC_GROWTH * 10) / 10

/** Todas las carreras con plan en la app pertenecen hoy a la lista «General». */
export const priceListFor = (_career: string): PriceList => PRICE_LISTS.general

export interface PeriodPrice {
  price?: number
  enrollment?: number
  services?: number
}

/** Costos estimados que se guardaron para un periodo (la primera vez que se calcularon). */
export interface SavedEstimate {
  price: number
  enrollment: number
  services: number
  insurance: number
}

export interface FinanceData {
  /** Estimados guardados por periodo: sirven de historial para comparar con lo que finalmente cobren. */
  estimates: Record<string, SavedEstimate>
  /** Lo que el alumno confirmó, por periodo (semestre 4 → "4", verano después del 4 → "4.5"). */
  prices: Record<string, PeriodPrice>
  /** Aumento estimado por semestre, en %. */
  growth: number
  insurance: boolean
}

export const emptyFinanceData = (): FinanceData => ({ prices: {}, estimates: {}, growth: DEFAULT_GROWTH, insurance: false })

type Field = keyof PeriodPrice

export interface Resolved {
  value: number
  confirmed: boolean
}

/**
 * Valor de un cobro en un periodo:
 * - si el alumno lo confirmó, ese valor;
 * - si no, el último confirmado antes, aumentado por semestre (verano: el del semestre anterior);
 * - si no hay nada confirmado, la tabla de ejemplo en el semestre de referencia.
 */
export function resolve(field: Field, period: number, data: FinanceData, anchor: number, list: PriceList): Resolved {
  const base = field === 'price' ? list.perCredit : field === 'enrollment' ? list.enrollment : list.services
  const summer = !Number.isInteger(period)
  const key = String(period)
  const own = data.prices[key]?.[field]
  if (own !== undefined) return { value: own, confirmed: true }
  // En verano el precio por crédito es el del semestre anterior; la inscripción de verano parte de 0.
  if (summer) return field === 'price' ? resolve('price', Math.floor(period), data, anchor, list) : { value: 0, confirmed: false }

  const confirmed = Object.entries(data.prices)
    .filter(([entry, item]) => Number.isInteger(Number(entry)) && item[field] !== undefined)
    .map(([entry, item]) => ({ semester: Number(entry), value: item[field] as number }))
    .sort((a, b) => a.semester - b.semester)
  if (confirmed.length === 0) {
    const steps = Math.max(0, period - anchor)
    return { value: Math.round(base * (1 + data.growth / 100) ** steps), confirmed: false }
  }
  const before = [...confirmed].reverse().find((item) => item.semester <= period)
  if (!before) return { value: confirmed[0].value, confirmed: false }
  return { value: Math.round(before.value * (1 + data.growth / 100) ** (period - before.semester)), confirmed: false }
}

/** Seguro de gastos médicos de un periodo: el de la tabla vigente (semestre actual) aumentado por semestre. */
export function insuranceFor(period: number, data: FinanceData, anchor: number): number {
  const steps = Math.max(0, Math.floor(period) - anchor)
  return Math.round(MEDICAL_INSURANCE * (1 + data.growth / 100) ** steps)
}

export interface HistoryRow {
  key: string
  label: string
  code?: string
  kind: 'oficial' | 'confirmado' | 'estimado'
  price: number
  enrollment: number
  services: number
  insurance: number
  /** Aumento del precio por crédito frente a la fila anterior, por semestre (%). */
  growth?: number
  /** Lo que se había estimado antes para este periodo (si ya hay un precio confirmado). */
  savedPrice?: number
}

/**
 * Historial de costos: primero las tablas oficiales (la más reciente es la base de todo lo que sigue)
 * y después cada semestre futuro del plan, calculado a partir del anterior.
 */
export function historyRows(periods: number[], data: FinanceData, anchor: number, list: PriceList): HistoryRow[] {
  const rows: HistoryRow[] = PRICE_HISTORY.map((table, index) => {
    const row = table.lists.general
    const previous = PRICE_HISTORY[index - 1]
    const steps = previous ? table.step - previous.step : 0
    return {
      key: table.code, label: table.label, code: table.code, kind: 'oficial' as const,
      price: row.perCredit, enrollment: row.enrollment, services: row.services, insurance: table.insurance,
      growth: previous ? ((row.perCredit / previous.lists.general.perCredit) ** (1 / steps) - 1) * 100 : undefined,
    }
  })
  let before = rows[rows.length - 1].price
  for (const period of periods.filter((item) => Number.isInteger(item) && item > anchor)) {
    const price = resolve('price', period, data, anchor, list)
    const saved = data.estimates[String(period)]
    rows.push({
      key: String(period), label: `Semestre ${period}`, kind: price.confirmed ? 'confirmado' : 'estimado',
      price: price.value, enrollment: resolve('enrollment', period, data, anchor, list).value, services: resolve('services', period, data, anchor, list).value,
      insurance: insuranceFor(period, data, anchor),
      growth: (price.value / before - 1) * 100,
      savedPrice: price.confirmed && saved ? saved.price : undefined,
    })
    before = price.value
  }
  return rows
}
