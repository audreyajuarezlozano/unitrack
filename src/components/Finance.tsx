import { useEffect, useMemo, useState } from 'react'
import { emptyFinanceData, historyRows, insuranceFor, LATEST_TABLE, priceListFor, resolve } from '../finance/pricing'
import type { FinanceData, PeriodPrice } from '../finance/pricing'
import { getFinanceData, setFinanceData } from '../lib/storage'
import { courseKind, creditsInSemester, formatCredits, isSummer, periodLabel } from '../plan'
import type { Course } from '../types'
import Icon from './Icon'

interface FinanceProps {
  userId: string
  career: string
  scholarship: string
  scholarshipPercent: number
  semester: number
  scholarshipBySemester?: Record<string, number>
  courses: Course[]
  maxSemester: number
  /** Semestres y veranos del plan, en orden. */
  periods: number[]
}

/** Una vez cerrada, la advertencia no vuelve a salir hasta recargar la página. */
let disclaimerClosed = false

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })
const whole = (value: string) => Math.max(0, Number(value) || 0)

export default function Finance({ userId, career, scholarship, scholarshipPercent, semester, scholarshipBySemester, courses, maxSemester, periods }: FinanceProps) {
  const list = priceListFor(career)
  const [data, setData] = useState<FinanceData>(() => getFinanceData(userId))
  const [credits, setCredits] = useState(() => creditsInSemester(courses, semester))
  const [installments, setInstallments] = useState(5)
  const [projected, setProjected] = useState(semester)
  const [discountPercent, setDiscountPercent] = useState(scholarshipPercent)
  const [showHistory, setShowHistory] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [showDisclaimer, setShowDisclaimer] = useState(!disclaimerClosed)
  const projectedPeriods = periods.length ? periods : Array.from({ length: Math.max(maxSemester, semester) }, (_, index) => index + 1)
  const summer = isSummer(projected)
  // En verano se paga todo junto, en una sola exhibición.
  const payments = summer ? 1 : installments
  const becaFor = (period: number) => scholarshipBySemester?.[Math.floor(period)] ?? scholarshipPercent

  const save = (next: FinanceData) => {
    setData(next)
    setFinanceData(userId, next)
  }
  /** Lo que el alumno escribe queda confirmado para ese periodo. */
  const confirm = (period: number, patch: PeriodPrice) => {
    const key = String(period)
    save({ ...data, prices: { ...data.prices, [key]: { ...data.prices[key], ...patch } } })
  }

  /** Vuelve a la tabla de la universidad: borra lo que escribiste y los estimados guardados. */
  const resetAll = () => {
    save(emptyFinanceData())
    setProjected(semester)
    setCredits(creditsInSemester(courses, semester))
    setInstallments(5)
    setDiscountPercent(scholarshipPercent)
    setConfirmReset(false)
  }

  const chooseSemester = (value: number) => {
    setProjected(value)
    setCredits(creditsInSemester(courses, value))
    // La beca del verano es la del semestre que lo antecede.
    const saved = scholarshipBySemester?.[Math.floor(value)]
    if (saved !== undefined) setDiscountPercent(saved)
  }

  const price = resolve('price', projected, data, semester, list)
  const enrollment = resolve('enrollment', projected, data, semester, list)
  const services = resolve('services', projected, data, semester, list)
  const insurance = data.insurance && !summer ? insuranceFor(projected, data, semester) : 0

  // La beca aplica al pago inicial y a las colegiaturas de la licenciatura; no a talleres ni a trámites y servicios.
  const workshopCredits = useMemo(() => courses.filter((course) => course.plannedSemester === projected && courseKind(course) === 'taller').reduce((sum, course) => sum + course.credits, 0), [courses, projected])
  const totals = useMemo(() => {
    const share = Math.min(100, Math.max(0, discountPercent)) / 100
    const noBeca = Math.min(Math.max(0, credits), workshopCredits)
    const tuition = Math.max(0, credits) * price.value
    const discount = (Math.max(0, credits) - noBeca) * price.value * share
    const netTuition = tuition - discount
    const enrollmentDiscount = enrollment.value * share
    const fees = enrollment.value - enrollmentDiscount + services.value
    return { tuition, discount, netTuition, noBeca, enrollmentDiscount, enrollmentNet: enrollment.value - enrollmentDiscount, fees, monthly: netTuition / Math.max(1, payments), total: netTuition + fees + insurance }
  }, [credits, workshopCredits, price.value, payments, discountPercent, enrollment.value, services.value, insurance])

  /** Lo que falta por pagar hasta terminar: cada periodo con materias por cursar, con su precio y su beca. */
  const projection = useMemo(() => {
    const rows = projectedPeriods
      .filter((period) => Math.floor(period) >= semester)
      .map((period) => {
        const pending = courses.filter((course) => course.plannedSemester === period && course.status !== 'cursada').reduce((sum, course) => sum + course.credits, 0)
        const rowPrice = resolve('price', period, data, semester, list)
        const workshops = courses.filter((course) => course.plannedSemester === period && course.status !== 'cursada' && courseKind(course) === 'taller').reduce((sum, course) => sum + course.credits, 0)
        const share = Math.min(100, Math.max(0, becaFor(period))) / 100
        const tuition = (pending - workshops) * rowPrice.value * (1 - share) + workshops * rowPrice.value
        const reenrollment = resolve('enrollment', period, data, semester, list).value * (1 - share)
        const services = resolve('services', period, data, semester, list).value
        const extra = data.insurance && !isSummer(period) ? insuranceFor(period, data, semester) : 0
        return { period, pending, price: rowPrice, tuition, reenrollment: pending > 0 ? reenrollment : 0, services: pending > 0 ? services : 0, extra: pending > 0 ? extra : 0 }
      })
      .filter((row) => row.pending > 0)
    return { rows, total: rows.reduce((sum, row) => sum + row.tuition + row.reenrollment + row.services + row.extra, 0) }
  }, [projectedPeriods, courses, data, semester, list, scholarshipBySemester, scholarshipPercent])

  const history = useMemo(() => historyRows(projectedPeriods, data, semester, list), [projectedPeriods, data, semester, list])

  // Los costos estimados se guardan la primera vez que se calculan: así queda un historial para comparar con lo que cobren.
  useEffect(() => {
    const missing = history.filter((row) => row.kind === 'estimado' && !data.estimates[row.key])
    if (missing.length === 0) return
    const estimates = { ...data.estimates }
    for (const row of missing) estimates[row.key] = { price: row.price, enrollment: row.enrollment, services: row.services, insurance: row.insurance }
    save({ ...data, estimates })
  }, [history]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="finance-page" aria-labelledby="finance-title">
      <header className="page-heading">
        <div>
          <span className="eyebrow">Finanzas académicas</span>
          <h1 id="finance-title">Proyecta tu colegiatura</h1>
        </div>
      </header>

      {showDisclaimer && (
        <div className="disclaimer" role="note">
          <Icon name="info" size={16} />
          <p>Todos los precios son estimados y pueden variar. Confirma siempre con el estado de cuenta que te envíe la universidad.</p>
          <button type="button" className="icon-button icon-button--sm" aria-label="Cerrar advertencia" onClick={() => { disclaimerClosed = true; setShowDisclaimer(false) }}><Icon name="close" size={16} /></button>
        </div>
      )}

      <div className="finance-layout">
        <form className="finance-form" data-tutorial="finance-form" onSubmit={(event) => event.preventDefault()}>
          <div className="finance-form__header"><span className="finance-symbol"><Icon name="finance" size={23} /></span><h2>Datos de tu carga</h2></div>
          <label className="field"><span>Periodo a proyectar</span><select value={projected} onChange={(e) => chooseSemester(Number(e.target.value))}>{projectedPeriods.map((item) => <option key={item} value={item}>{periodLabel(item)}{scholarshipBySemester?.[Math.floor(item)] !== undefined ? ` · beca ${scholarshipBySemester[Math.floor(item)]}%` : ''}</option>)}</select></label>
          <label className="field"><span>Créditos cargados</span><input type="number" min="0" max="80" value={credits} onChange={(e) => setCredits(Number(e.target.value))} /></label>

          <label className="field">
            <span>Precio por crédito <b className={`price-chip${price.confirmed ? ' is-confirmed' : ''}`}>{price.confirmed ? 'Confirmado' : 'Estimado'}</b></span>
            <input type="number" min="0" value={price.value} disabled={summer} onChange={(e) => confirm(Math.floor(projected), { price: whole(e.target.value) })} />
          </label>

          <label className="field"><span>{summer ? 'Forma de pago' : 'Número de mensualidades'}</span>{summer ? <input value="Pago único (verano)" disabled readOnly /> : <input type="number" min="1" max="12" value={installments} onChange={(e) => setInstallments(Number(e.target.value))} />}</label>

          {!summer && (
            <div className="finance-pair">
            <label className="field"><span>Reinscripción <b className={`price-chip${enrollment.confirmed ? ' is-confirmed' : ''}`}>{enrollment.confirmed ? 'Confirmado' : 'Estimado'}</b></span><input type="number" min="0" value={enrollment.value} onChange={(e) => confirm(projected, { enrollment: whole(e.target.value) })} /></label>
            <label className="field"><span>Trámites <b className={`price-chip${services.confirmed ? ' is-confirmed' : ''}`}>{services.confirmed ? 'Confirmado' : 'Estimado'}</b></span><input type="number" min="0" value={services.value} onChange={(e) => confirm(projected, { services: whole(e.target.value) })} /></label>
          </div>
          )}

          <label className="check-row"><input type="checkbox" checked={data.insurance} onChange={(e) => save({ ...data, insurance: e.target.checked })} /><span>Incluir seguro de gastos médicos mayores ({money.format(insuranceFor(projected, data, semester))} en este periodo)</span></label>

          <div className="scholarship-box"><div><span className="eyebrow">Beca registrada</span><strong>{scholarship || 'Sin beca'}</strong></div><label><span>Descuento</span><div className="input-suffix"><input type="number" min="0" max="100" value={discountPercent} onChange={(e) => setDiscountPercent(Number(e.target.value))} /><span>%</span></div></label></div>

          <label className="field"><span>Aumento estimado por semestre</span><div className="input-suffix"><input type="number" min="0" max="50" step="0.5" value={data.growth} onChange={(e) => save({ ...data, growth: whole(e.target.value) })} /><span>%</span></div></label>
          <button className="button button--secondary" type="button" onClick={() => setConfirmReset(true)}>Restablecer datos originales</button>
        </form>

        <aside className="finance-summary" aria-live="polite">
          <span className="eyebrow light">{summer ? 'Tu pago único estimado' : 'Tu mensualidad estimada'}</span>
          <strong className="finance-monthly">{money.format(totals.monthly)}</strong>
          <span className="finance-installments">{summer ? 'en una sola exhibición' : `por ${installments} mensualidades`}</span>
          <div className="finance-breakdown">
            <div><span>Carga académica</span><strong>{credits} créditos × {money.format(price.value)}{totals.noBeca > 0 && ` · ${formatCredits(totals.noBeca)} cr. de talleres sin beca`}</strong><b>{money.format(totals.tuition)}</b></div>
            <div className="discount"><span>Descuento por beca ({discountPercent}%)</span><b>− {money.format(totals.discount)}</b></div>
            <div className="total"><span>Colegiatura con beca</span><b>{money.format(totals.netTuition)}</b></div>
            {!summer && <div><span>Reinscripción</span><b>{money.format(enrollment.value)}</b></div>}
            {!summer && totals.enrollmentDiscount > 0 && <div className="discount"><span>Descuento en reinscripción ({discountPercent}%)</span><b>− {money.format(totals.enrollmentDiscount)}</b></div>}
            {!summer && <div><span>Trámites y servicios</span><b>{money.format(services.value)}</b></div>}
            {insurance > 0 && <div><span>Seguro de gastos médicos</span><b>{money.format(insurance)}</b></div>}
            <div className="total"><span>Total del periodo</span><b>{money.format(totals.total)}</b></div>
          </div>
          <p className="finance-note">* La beca aplica solo al pago inicial y a las colegiaturas de la licenciatura. No aplica a talleres, materias remediales, idiomas, Ruta Anáhuac ni a trámites y servicios.</p>
        </aside>
      </div>

      <section className="finance-projection" data-tutorial="finance-projection" aria-labelledby="projection-title">
        <div className="section-heading"><h2 id="projection-title">Costo estimado para terminar</h2></div>
        {projection.rows.length ? (
          <div className="finance-table-wrap">
            <table className="finance-table">
              <thead><tr><th>Periodo</th><th>Créditos por cursar</th><th>Precio por crédito</th><th>Colegiatura con beca</th><th>Reinscripción con beca</th><th>Trámites y servicios</th>{data.insurance && <th>Seguro</th>}<th>Total</th></tr></thead>
              <tbody>
                {projection.rows.map((row) => (
                  <tr key={row.period}>
                    <td>{periodLabel(row.period)}</td>
                    <td>{formatCredits(row.pending)}</td>
                    <td>{money.format(row.price.value)} {!row.price.confirmed && <b className="price-chip">Estimado</b>}</td>
                    <td>{money.format(row.tuition)}</td>
                    <td>{money.format(row.reenrollment)}</td>
                    <td>{money.format(row.services)}</td>
                    {data.insurance && <td>{money.format(row.extra)}</td>}
                    <td><strong>{money.format(row.tuition + row.reenrollment + row.services + row.extra)}</strong></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><th colSpan={data.insurance ? 7 : 6}>Total estimado hasta terminar</th><td><strong>{money.format(projection.total)}</strong></td></tr></tfoot>
            </table>
          </div>
        ) : <p className="field-hint">No hay materias por cursar en la planeación.</p>}
        <label className="check-row"><input type="checkbox" checked={showHistory} onChange={(e) => setShowHistory(e.target.checked)} /><span>Mostrar historial de costos</span></label>
        {showHistory && (
          <div className="finance-table-wrap">
            <table className="finance-table">
              <thead><tr><th>Semestre</th><th>Origen</th><th>Precio por crédito</th><th>Aumento por semestre</th><th>Reinscripción</th><th>Trámites y servicios</th><th>Seguro</th></tr></thead>
              <tbody>
                {history.map((row) => (
                  <tr key={row.key} className={row.code === LATEST_TABLE.code ? 'is-base' : ''}>
                    <td>{row.label}</td>
                    <td>{row.kind === 'oficial' ? `Tabla ${row.code}${row.code === LATEST_TABLE.code ? ' · base' : ''}` : row.kind === 'confirmado' ? 'Confirmado' : 'Estimado'}</td>
                    <td>{money.format(row.price)}{row.savedPrice !== undefined && <small> estimado: {money.format(row.savedPrice)}</small>}</td>
                    <td>{row.growth === undefined ? '—' : `${row.growth.toFixed(1)}%`}</td>
                    <td>{money.format(row.enrollment)}</td>
                    <td>{money.format(row.services)}</td>
                    <td>{money.format(row.insurance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {confirmReset && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setConfirmReset(false)}>
          <section className="modal-card modal-card--compact" role="dialog" aria-modal="true" aria-labelledby="reset-title">
            <button className="icon-button modal-close" type="button" aria-label="Cerrar" onClick={() => setConfirmReset(false)}><Icon name="close" /></button>
            <div className="modal-icon"><Icon name="undo" size={26} /></div>
            <h2 id="reset-title">¿Restablecer los datos?</h2>
            <p>Se borrarán los precios que confirmaste, los estimados guardados y el aumento que escribiste. Volverás a la tabla de la universidad ({LATEST_TABLE.label}).</p>
            <div className="modal-actions"><button className="button button--secondary" type="button" onClick={() => setConfirmReset(false)}>Cancelar</button><button className="button button--primary" type="button" onClick={resetAll}>Restablecer</button></div>
          </section>
        </div>
      )}
    </section>
  )
}
