import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { SCHOLARSHIP_OPTIONS } from '../data'
import type { SessionUser } from '../types'
import Icon from './Icon'

export interface ProfileChanges {
  name: string
  semester: number
  scholarship: string
  scholarshipPercent: number
  scholarshipBySemester: Record<string, number>
}

interface ProfileModalProps {
  user: SessionUser
  /** Cuántos semestres tiene el plan del alumno (puede pasar de 8). */
  maxSemester: number
  onClose: () => void
  onSave: (changes: ProfileChanges) => void
}

const NO_SCHOLARSHIP = SCHOLARSHIP_OPTIONS[0]

/** Valores iniciales: lo guardado por semestre; si no hay nada, el semestre actual y los siguientes usan la beca vigente. */
function initialPercents(user: SessionUser, SEMESTERS: number[]): Record<number, string> {
  const result: Record<number, string> = {}
  for (const semester of SEMESTERS) {
    const saved = user.scholarshipBySemester?.[semester]
    if (saved !== undefined) result[semester] = String(saved)
    else result[semester] = semester >= user.semester ? String(user.scholarshipPercent) : ''
  }
  return result
}

export default function ProfileModal({ user, maxSemester, onClose, onSave }: ProfileModalProps) {
  const SEMESTERS = useMemo(() => Array.from({ length: Math.max(maxSemester, user.semester) }, (_, index) => index + 1), [maxSemester, user.semester])
  const [name, setName] = useState(user.name)
  const [semester, setSemester] = useState(user.semester)
  const [scholarship, setScholarship] = useState(user.scholarship)
  const [percents, setPercents] = useState(() => initialPercents(user, SEMESTERS))
  const [errors, setErrors] = useState<Record<string, string>>({})

  const hasScholarship = scholarship !== NO_SCHOLARSHIP

  const chooseScholarship = (value: string) => {
    setScholarship(value)
    // Sin beca ahora: este semestre y los siguientes quedan en 0; lo anterior (historial) se conserva.
    if (value === NO_SCHOLARSHIP) setPercents((current) => Object.fromEntries(SEMESTERS.map((item) => [item, item >= semester ? '0' : current[item]])))
  }

  const setPercent = (target: number, value: string) => setPercents((current) => ({ ...current, [target]: value }))

  const repeatCurrent = () => setPercents((current) => {
    const next = { ...current }
    for (const item of SEMESTERS) if (item > semester) next[item] = current[semester]
    return next
  })

  const validate = () => {
    const next: Record<string, string> = {}
    if (name.trim().length < 3) next.name = 'Escribe tu nombre completo.'
    for (const item of SEMESTERS) {
      const raw = percents[item].trim()
      if (raw === '') continue // vacío = ese semestre fue sin beca (0%)
      const value = Number(raw)
      if (!Number.isFinite(value) || value < 0 || value > 100) next[`p${item}`] = 'Debe estar entre 0 y 100.'
    }
    return next
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) return
    const bySemester: Record<string, number> = {}
    for (const item of SEMESTERS) bySemester[String(item)] = percents[item].trim() === '' ? 0 : Number(percents[item])
    onSave({ name: name.trim(), semester, scholarship, scholarshipPercent: bySemester[String(semester)], scholarshipBySemester: bySemester })
  }

  const errorList = Object.values(errors)

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="modal-card profile-card" role="dialog" aria-modal="true" aria-labelledby="profile-title" onSubmit={submit} noValidate>
        <button className="icon-button modal-close" type="button" aria-label="Cerrar" onClick={onClose}><Icon name="close" /></button>
        <h2 id="profile-title">Editar perfil</h2>

        <label className="field">
          <span>Nombre</span>
          <input value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} autoComplete="name" />
        </label>

        <div className="profile-row">
          <label className="field">
            <span>Semestre actual</span>
            <select value={semester} onChange={(event) => setSemester(Number(event.target.value))}>
              {SEMESTERS.map((item) => <option key={item} value={item}>{item}º</option>)}
            </select>
          </label>
          <label className="field">
            <span>Tipo de beca</span>
            <select value={scholarship} onChange={(event) => chooseScholarship(event.target.value)}>
              {SCHOLARSHIP_OPTIONS.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
        </div>

        {semester !== user.semester && (
          <div className="alert" role="status"><Icon name="info" size={20} /><span>Al guardar, las materias de tu planeación de los semestres anteriores al {semester}º se marcarán como cursadas y tu progreso se actualizará.</span></div>
        )}

        <fieldset className="profile-scholarship">
          <legend>Porcentaje de beca por semestre</legend>
          <p>La beca puede cambiar de un semestre a otro. Si en un semestre no tuviste beca, déjalo vacío o en 0.</p>
          <div className="profile-percents">
            {SEMESTERS.map((item) => (
              <label key={item} className={`profile-percent${item === semester ? ' is-current' : ''}`}>
                <span>Sem. {item}{item === semester ? ' · actual' : ''}</span>
                <div className="input-suffix">
                  <input type="number" min={0} max={100} inputMode="decimal" value={percents[item]} disabled={!hasScholarship && item >= semester} placeholder="0" aria-invalid={Boolean(errors[`p${item}`])} onChange={(event) => setPercent(item, event.target.value)} />
                  <span>%</span>
                </div>
              </label>
            ))}
          </div>
          {hasScholarship && semester < SEMESTERS.length && (
            <button className="button button--secondary profile-repeat" type="button" onClick={repeatCurrent}>Repetir el % actual en los semestres siguientes</button>
          )}
        </fieldset>

        {errorList.length > 0 && (
          <div className="alert alert--error" role="alert">
            <Icon name="alert" size={20} />
            <span>{errorList.map((message, index) => <span key={index} className="profile-error">{message}</span>)}</span>
          </div>
        )}

        <div className="modal-actions">
          <button className="button button--secondary" type="button" onClick={onClose}>Cancelar</button>
          <button className="button button--primary" type="submit">Guardar perfil</button>
        </div>
      </form>
    </div>
  )
}
