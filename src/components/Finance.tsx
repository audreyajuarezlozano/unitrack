import { useMemo, useState } from 'react'
import { creditsInSemester, formatCredits, isSummer, periodLabel } from '../plan'
import type { Course } from '../types'
import Icon from './Icon'

interface FinanceProps {
  scholarship: string
  scholarshipPercent: number
  semester: number
  scholarshipBySemester?: Record<string, number>
  courses: Course[]
  maxSemester: number
  /** Semestres y veranos del plan, en orden. */
  periods: number[]
}

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })

export default function Finance({ scholarship, scholarshipPercent, semester, scholarshipBySemester, courses, maxSemester, periods }: FinanceProps) {
  const [credits, setCredits] = useState(() => creditsInSemester(courses, semester))
  const [installments, setInstallments] = useState(5)
  const [discountPercent, setDiscountPercent] = useState(scholarshipPercent)
  const [projected, setProjected] = useState(semester)
  const pricePerCredit = 2000
  const projectedSemesters = periods.length ? periods : Array.from({ length: Math.max(maxSemester, semester) }, (_, index) => index + 1)
  const summer = isSummer(projected)
  // En verano se paga todo junto, en una sola exhibición.
  const payments = summer ? 1 : installments
  const chooseSemester = (value: number) => {
    setProjected(value)
    setCredits(creditsInSemester(courses, value))
    // La beca del verano es la del semestre que lo antecede.
    const saved = scholarshipBySemester?.[Math.floor(value)]
    if (saved !== undefined) setDiscountPercent(saved)
  }

  const totals = useMemo(() => {
    const tuition = Math.max(0, credits) * Math.max(0, pricePerCredit)
    const discount = tuition * Math.min(100, Math.max(0, discountPercent)) / 100
    const netTuition = tuition - discount
    return { tuition, discount, netTuition, monthly: netTuition / Math.max(1, payments) }
  }, [credits, pricePerCredit, payments, discountPercent])

  return (
    <section className="finance-page" aria-labelledby="finance-title">
      <header className="page-heading">
        <div>
          <span className="eyebrow">Finanzas académicas</span>
          <h1 id="finance-title">Proyecta tu colegiatura</h1>
        </div>
      </header>

      <div className="finance-layout">
        <form className="finance-form" onSubmit={(event) => event.preventDefault()}>
          <div className="finance-form__header"><span className="finance-symbol"><Icon name="finance" size={23} /></span><h2>Datos de tu carga</h2></div>
          <label className="field"><span>Semestre a proyectar</span><select value={projected} onChange={(e) => chooseSemester(Number(e.target.value))}>{projectedSemesters.map((item) => <option key={item} value={item}>{periodLabel(item)}{scholarshipBySemester?.[Math.floor(item)] !== undefined ? ` · beca ${scholarshipBySemester[Math.floor(item)]}%` : ''}</option>)}</select></label>
          <label className="field"><span>Créditos cargados</span><input type="number" min="0" max="80" value={credits} onChange={(e) => setCredits(Number(e.target.value))} /><span className="field-hint">En tu planeación, el {periodLabel(projected).toLowerCase()} tiene {formatCredits(creditsInSemester(courses, projected))} créditos. Puedes editarlo.</span></label>
          <div className="credit-value"><span>Valor estimado por crédito</span><strong>Diseño Multimedia · {money.format(pricePerCredit)}</strong></div>
          <label className="field"><span>{summer ? 'Forma de pago' : 'Número de mensualidades'}</span>{summer ? <input value="Pago único (verano)" disabled readOnly /> : <input type="number" min="1" max="12" value={installments} onChange={(e) => setInstallments(Number(e.target.value))} />}{summer && <span className="field-hint">El verano dura un mes: los créditos se cobran todos juntos.</span>}</label>
          <div className="scholarship-box"><div><span className="eyebrow">Beca registrada</span><strong>{scholarship || 'Sin beca'}</strong></div><label><span>Descuento</span><div className="input-suffix"><input type="number" min="0" max="100" value={discountPercent} onChange={(e) => setDiscountPercent(Number(e.target.value))} /><span>%</span></div></label></div>
        </form>

        <aside className="finance-summary" aria-live="polite">
          <span className="eyebrow light">{summer ? 'Tu pago único estimado' : 'Tu mensualidad estimada'}</span>
          <strong className="finance-monthly">{money.format(totals.monthly)}</strong>
          <span className="finance-installments">{summer ? 'en una sola exhibición' : `por ${installments} mensualidades`}</span>
          <div className="finance-breakdown">
            <div><span>Carga académica</span><strong>{credits} créditos × {money.format(pricePerCredit)}</strong><b>{money.format(totals.tuition)}</b></div>
            <div className="discount"><span>Descuento por beca ({discountPercent}%)</span><b>− {money.format(totals.discount)}</b></div>
            <div className="total"><span>Total con beca</span><b>{money.format(totals.netTuition)}</b></div>
          </div>
        </aside>
      </div>
    </section>
  )
}
