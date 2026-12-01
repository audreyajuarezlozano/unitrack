import { useEffect, useState } from 'react'
import Icon from './Icon'

interface TutorialProps {
  open: boolean
  onClose: (neverShow: boolean, completed?: boolean) => void
}

const steps = [
  { target: 'main-navigation', label: 'Navegación principal', title: 'Tres espacios, un mismo plan', text: 'Cambia entre Planeación, Progreso y Calendario desde esta barra.' },
  { target: 'planning-view-toggle', label: 'Control de visualización', title: 'Mira el plan a tu manera', text: 'Alterna entre la vista por semestres y una lista compacta.' },
  { target: 'course-planner', label: 'Materias', title: 'Selecciona y organiza', text: 'Marca materias, cambia su estado y muévelas al semestre que quieras planear.' },
  { target: 'planning-actions', label: 'Guardar y revertir', title: 'Tus cambios bajo control', text: 'Guarda una versión o vuelve al último guardado sin perder tu cuenta.' },
]

export default function Tutorial({ open, onClose }: TutorialProps) {
  const [step, setStep] = useState(0)
  const [neverShow, setNeverShow] = useState(false)

  useEffect(() => {
    if (!open) return
    setStep(0)
    setNeverShow(false)
  }, [open])

  useEffect(() => {
    document.querySelectorAll('.tutorial-focus').forEach((node) => node.classList.remove('tutorial-focus'))
    if (!open) return
    const element = document.querySelector(`[data-tutorial="${steps[step].target}"]`)
    element?.classList.add('tutorial-focus')
    element?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    return () => element?.classList.remove('tutorial-focus')
  }, [open, step])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose(neverShow)
      if (event.key === 'ArrowRight') setStep((current) => Math.min(steps.length - 1, current + 1))
      if (event.key === 'ArrowLeft') setStep((current) => Math.max(0, current - 1))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, neverShow, onClose])

  if (!open) return null
  const current = steps[step]

  return (
    <div className="tutorial-layer" aria-live="polite">
      <section className="tutorial-card" role="dialog" aria-modal="false" aria-labelledby="tutorial-title">
        <button className="icon-button tutorial-close" type="button" aria-label="Cerrar tutorial" onClick={() => onClose(neverShow)}><Icon name="close" /></button>
        <div className="tutorial-kicker"><span>{step + 1}</span>{current.label}</div>
        <h2 id="tutorial-title">{current.title}</h2>
        <p>{current.text}</p>
        <div className="tutorial-dots" aria-label={`Paso ${step + 1} de ${steps.length}`}>{steps.map((_, index) => <span key={index} className={index === step ? 'active' : ''} />)}</div>
        <label className="check-row"><input type="checkbox" checked={neverShow} onChange={(event) => setNeverShow(event.target.checked)} /> <span>No volver a mostrar</span></label>
        <div className="tutorial-actions">
          <button className="button ghost" type="button" disabled={step === 0} onClick={() => setStep((currentStep) => currentStep - 1)}>Anterior</button>
          <button className="button primary" type="button" onClick={() => step === steps.length - 1 ? onClose(neverShow, true) : setStep((currentStep) => currentStep + 1)}>{step === steps.length - 1 ? 'Terminar' : 'Siguiente'}</button>
        </div>
      </section>
    </div>
  )
}
