import { useEffect, useState } from 'react'
import type { AppView } from '../types'
import Icon from './Icon'

interface TutorialProps {
  open: boolean
  onClose: (neverShow: boolean, completed?: boolean) => void
  /** Cambia de pantalla para mostrar cada paso donde corresponde. */
  onNavigate: (view: AppView) => void
}

const steps: { view: AppView; target: string; label: string; title: string; text: string }[] = [
  { view: 'planeacion', target: 'main-navigation', label: 'Navegación', title: 'Cuatro espacios, un mismo plan', text: 'Cambia entre Planeación, Progreso, Calendario y Finanzas desde esta barra.' },
  { view: 'planeacion', target: 'planning-view-toggle', label: 'Filtros', title: 'Filtra tus materias', text: 'Muestra un bloque o un tipo de materia, u oculta las cursadas; «Mostrar códigos» agrega el código de cada materia, que sirve para buscar sus secciones en el SIU al cargar materias. Cada alumno debe cursar 5 materias en inglés: marca «Cursar en inglés» en las que tengan esa versión.' },
  { view: 'planeacion', target: 'course-planner', label: 'Materias', title: 'Arrastra y organiza', text: 'Mueve cada materia a otro semestre arrastrándola o con las flechas, y cambia su orden dentro del semestre. Las materias seriadas avisan qué debes cursar antes.' },
  { view: 'planeacion', target: 'planning-add', label: 'Periodos', title: 'Agrega semestres y veranos', text: 'Agrega semestres si vas con retraso, o un verano entre semestres. El límite de carga es de 60 créditos por semestre y 21 por verano; si lo pasas verás un aviso, pero nada se bloquea.' },
  { view: 'planeacion', target: 'planning-actions', label: 'Guardar', title: 'Tus cambios bajo control', text: 'Guarda una versión o vuelve al último guardado sin perder tu cuenta.' },
  { view: 'progreso', target: 'progress-hero', label: 'Progreso', title: 'Cómo se calcula tu avance', text: 'Es el total de créditos cursados entre los créditos del plan; las materias en curso aún no cuentan. Los semestres que agregues cuentan como parte de tu carrera.' },
  { view: 'calendario', target: 'calendar-toolbar', label: 'Calendario', title: 'Fechas del semestre', text: 'Cambia de vista y filtra por tipo de fecha: pagos, vacaciones, trámites. En la vista de semestre, toca un día para ver sus eventos.' },
  { view: 'finanzas', target: 'finance-form', label: 'Finanzas', title: 'Tu costo por periodo', text: 'Escribe el precio por crédito que te manden por correo; lo que no confirmes se estima con el aumento por semestre. La reinscripción y los trámites se cobran aparte; la beca aplica a la reinscripción y a la colegiatura, no a trámites ni a talleres. En verano solo se cobra la colegiatura, en una sola exhibición, con el precio y la beca del semestre anterior.' },
  { view: 'finanzas', target: 'finance-projection', label: 'Proyección', title: 'Cuánto falta por pagar', text: 'Suma cada periodo con su precio y su beca. El historial guarda tus estimados junto a las tablas de la universidad, y de ahí sale el aumento por defecto. «Restablecer» vuelve a la tabla original.' },
  { view: 'planeacion', target: 'user-menu', label: 'Perfil', title: 'Edita tu perfil', text: 'Cambia tu nombre, tu semestre y la beca de cada semestre (en blanco o en 0 si no tuviste). Al cambiar de semestre, la planeación y el progreso se actualizan.' },
]

export default function Tutorial({ open, onClose, onNavigate }: TutorialProps) {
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
    onNavigate(steps[step].view)
    let element: Element | null = null
    // Espera un instante a que la pantalla del paso termine de mostrarse.
    const timer = window.setTimeout(() => {
      element = document.querySelector(`[data-tutorial="${steps[step].target}"]`)
      element?.classList.add('tutorial-focus')
      element?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }, 80)
    return () => {
      window.clearTimeout(timer)
      element?.classList.remove('tutorial-focus')
    }
  }, [open, step]) // eslint-disable-line react-hooks/exhaustive-deps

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
          <button className="button button--secondary" type="button" disabled={step === 0} onClick={() => setStep((currentStep) => currentStep - 1)}>Anterior</button>
          <button className="button button--primary" type="button" onClick={() => step === steps.length - 1 ? onClose(neverShow, true) : setStep((currentStep) => currentStep + 1)}>{step === steps.length - 1 ? 'Terminar' : 'Siguiente'}</button>
        </div>
      </section>
    </div>
  )
}
