import { FormEvent, useState } from 'react'
import { DEMO_USER, SCHOLARSHIP_OPTIONS } from '../data'
import { login, registerUser } from '../lib/storage'
import { CAREERS } from '../plan'
import type { SessionUser } from '../types'
import Icon from './Icon'
import UniTrackLogo from './UniTrackLogo'

interface AuthProps {
  onAuthenticated: (user: SessionUser) => void
}

type FieldErrors = Partial<Record<string, string>>

const initialForm = {
  name: '',
  email: '',
  studentId: '',
  career: CAREERS[0],
  semester: '1',
  scholarship: SCHOLARSHIP_OPTIONS[0],
  scholarshipPercent: '0',
  password: '',
  confirmPassword: '',
}

function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null
  return <span id={id} className="field-error" role="alert"><Icon name="alert" size={15} />{children}</span>
}

/** Aviso con ícono para que el error no dependa solo del color. */
function Alert({ kind, children }: { kind: 'error' | 'success'; children: string }) {
  return (
    <div className={`alert alert--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <Icon name={kind === 'error' ? 'alert' : 'check'} size={20} /><span>{children}</span>
    </div>
  )
}

/** Campo de contraseña con botón para ver u ocultar lo que se escribe. */
function PasswordInput({ label, value, onChange, autoComplete, errorId, error, invalid }: {
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
  errorId?: string
  error?: string
  invalid?: boolean
}) {
  const [visible, setVisible] = useState(false)
  return (
    <label className="field">
      <span>{label}</span>
      <div className="password-field">
        <input type={visible ? 'text' : 'password'} value={value} onChange={(event) => onChange(event.target.value)} autoComplete={autoComplete} aria-describedby={errorId} aria-invalid={invalid || Boolean(error)} />
        <button className="password-toggle" type="button" aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={visible} onClick={() => setVisible((current) => !current)}>
          <Icon name={visible ? 'eye-off' : 'eye'} />
        </button>
      </div>
      {errorId && <FieldError id={errorId}>{error}</FieldError>}
    </label>
  )
}

export default function Auth({ onAuthenticated }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login')
  const [resetEmail, setResetEmail] = useState('')
  const [resetError, setResetError] = useState('')
  const [resetSent, setResetSent] = useState(false)
  // El usuario de prueba viene escrito de inicio para poder entrar con un clic.
  const [email, setEmail] = useState(DEMO_USER.email)
  const [password, setPassword] = useState(DEMO_USER.password)
  const [loginError, setLoginError] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState<FieldErrors>({})

  const switchMode = (next: 'login' | 'register' | 'forgot') => {
    setMode(next)
    setResetError('')
    setResetSent(false)
    setLoginError('')
    setErrors({})
  }

  const submitLogin = (event: FormEvent) => {
    event.preventDefault()
    setLoginError('')
    if (!email.trim() || !password) {
      setLoginError('Escribe tu correo institucional y contraseña.')
      return
    }
    const user = login(email, password)
    if (!user) {
      setLoginError('Los datos no coinciden. Revisa el correo y la contraseña.')
      return
    }
    onAuthenticated(user)
  }

  /* Solo demostración: no se envía ningún correo. */
  const submitReset = (event: FormEvent) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(resetEmail.trim())) {
      setResetError('Escribe un correo válido, por ejemplo nombre@anahuac.mx.')
      return
    }
    setResetError('')
    setResetSent(true)
  }

  const validateRegister = () => {
    const next: FieldErrors = {}
    if (!form.name.trim()) next.name = 'Escribe tu nombre completo.'
    if (!form.email.trim()) next.email = 'Escribe tu correo institucional.'
    else if (!/^[^\s@]+@(?:anahuac\.mx|anahuac\.edu\.mx)$/i.test(form.email.trim())) {
      next.email = 'Usa un correo institucional @anahuac.mx.'
    }
    if (!form.studentId.trim()) next.studentId = 'Escribe tu matrícula.'
    else if (!/^[A-Za-z0-9-]{5,16}$/.test(form.studentId.trim())) next.studentId = 'Usa de 5 a 16 letras o números.'
    const percent = Number(form.scholarshipPercent)
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) next.scholarshipPercent = 'El porcentaje debe estar entre 0 y 100.'
    else if (form.scholarship === SCHOLARSHIP_OPTIONS[0] && percent !== 0) next.scholarshipPercent = 'Sin beca corresponde a 0%.'
    else if (form.scholarship !== SCHOLARSHIP_OPTIONS[0] && percent === 0) next.scholarshipPercent = 'Indica un porcentaje mayor a 0.'
    if (form.password.length < 8 || !/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password) || !/\d/.test(form.password)) {
      next.password = 'Usa al menos 8 caracteres, mayúscula, minúscula y número.'
    }
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Las contraseñas no coinciden.'
    return next
  }

  const submitRegister = (event: FormEvent) => {
    event.preventDefault()
    const next = validateRegister()
    setErrors(next)
    if (Object.keys(next).length) return
    const result = registerUser({
      name: form.name,
      email: form.email,
      studentId: form.studentId,
      career: form.career,
      semester: Number(form.semester),
      scholarship: form.scholarship,
      scholarshipPercent: Number(form.scholarshipPercent),
      password: form.password,
    })
    if (!result.ok) {
      setErrors({ [result.field]: result.message })
      return
    }
    setConfirmation('Cuenta creada. Ya puedes iniciar sesión con tu correo institucional.')
    setEmail(form.email.trim())
    setPassword('')
    setForm(initialForm)
    setMode('login')
  }

  const update = (field: keyof typeof form, value: string) => {
    setForm((current) => {
      const next = { ...current, [field]: value }
      if (field === 'scholarship' && value === SCHOLARSHIP_OPTIONS[0]) next.scholarshipPercent = '0'
      return next
    })
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  return (
    <main className="auth-page">
      <section className="auth-visual" aria-label="Presentación de UniTrack">
        <UniTrackLogo inverse />
        <div className="auth-visual-copy">
          <span className="eyebrow">Universidad Anáhuac Cancún</span>
          <h1>Tu trayectoria<br />comienza aquí.</h1>
          <p>Planea tu semestre, consulta fechas clave y administra tu colegiatura desde un solo lugar.</p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <header className="auth-header">
            <div className="mobile-brand"><UniTrackLogo compact /><span>UniTrack</span></div>
            <h2>{mode === 'login' ? 'Bienvenido de vuelta' : mode === 'register' ? 'Crea tu cuenta' : 'Recupera tu contraseña'}</h2>
          </header>

          {mode === 'login' ? (
            <form className="form-stack" onSubmit={submitLogin} noValidate>
              {confirmation && <Alert kind="success">{confirmation}</Alert>}
              <label className="field">
                <span>Correo institucional</span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="nombre@anahuac.mx" aria-invalid={Boolean(loginError)} />
              </label>
              <PasswordInput label="Contraseña" value={password} onChange={setPassword} autoComplete="current-password" invalid={Boolean(loginError)} />
              <button className="text-button forgot-link" type="button" onClick={() => { setResetEmail(email); switchMode('forgot') }}>¿Olvidaste tu contraseña?</button>
              {loginError && <Alert kind="error">{loginError}</Alert>}
              <div className="form-actions">
                <button className="button button--primary button--full" type="submit">Iniciar sesión</button>
                <button className="text-button" type="button" onClick={() => switchMode('register')}>Crear cuenta</button>
              </div>
            </form>
          ) : mode === 'forgot' ? (
            <form className="form-stack" onSubmit={submitReset} noValidate>
              <p className="auth-hint">Escribe tu correo institucional y te enviaremos las instrucciones para crear una contraseña nueva.</p>
              <label className="field">
                <span>Correo institucional</span>
                <input type="email" value={resetEmail} onChange={(event) => { setResetEmail(event.target.value); setResetSent(false) }} autoComplete="email" placeholder="nombre@anahuac.mx" aria-invalid={Boolean(resetError)} />
              </label>
              {resetError && <Alert kind="error">{resetError}</Alert>}
              {resetSent && <Alert kind="success">Si el correo está registrado, recibirás las instrucciones en unos minutos. (Demostración: no se envía ningún correo.)</Alert>}
              <div className="form-actions">
                <button className="button button--primary button--full" type="submit">Enviar instrucciones</button>
                <button className="text-button" type="button" onClick={() => switchMode('login')}>Volver a iniciar sesión</button>
              </div>
            </form>
          ) : (
            <form onSubmit={submitRegister} noValidate>
              <div className="form-grid">
                <label className="field span-2"><span>Nombre completo</span><input value={form.name} onChange={(e) => update('name', e.target.value)} aria-describedby="err-name" aria-invalid={Boolean(errors.name)} /><FieldError id="err-name">{errors.name}</FieldError></label>
                <label className="field"><span>Correo institucional</span><input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="nombre@anahuac.mx" aria-describedby="err-email" aria-invalid={Boolean(errors.email)} /><FieldError id="err-email">{errors.email}</FieldError></label>
                <label className="field"><span>Matrícula</span><input value={form.studentId} onChange={(e) => update('studentId', e.target.value)} aria-describedby="err-studentId" aria-invalid={Boolean(errors.studentId)} /><FieldError id="err-studentId">{errors.studentId}</FieldError></label>
                <label className="field"><span>Carrera</span><select value={form.career} onChange={(e) => update('career', e.target.value)}>{CAREERS.map((career) => <option key={career}>{career}</option>)}</select></label>
                <label className="field"><span>Semestre</span><select value={form.semester} onChange={(e) => update('semester', e.target.value)}>{Array.from({ length: 10 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}º semestre</option>)}</select></label>
                <label className="field"><span>Beca</span><select value={form.scholarship} onChange={(e) => update('scholarship', e.target.value)}>{SCHOLARSHIP_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
                <label className="field"><span>Porcentaje de beca</span><div className="input-suffix"><input type="number" min="0" max="100" value={form.scholarshipPercent} onChange={(e) => update('scholarshipPercent', e.target.value)} disabled={form.scholarship === SCHOLARSHIP_OPTIONS[0]} aria-describedby="err-scholarshipPercent" aria-invalid={Boolean(errors.scholarshipPercent)} /><span>%</span></div><FieldError id="err-scholarshipPercent">{errors.scholarshipPercent}</FieldError></label>
                <PasswordInput label="Contraseña" value={form.password} onChange={(value) => update('password', value)} autoComplete="new-password" errorId="err-password" error={errors.password} />
                <PasswordInput label="Confirmar contraseña" value={form.confirmPassword} onChange={(value) => update('confirmPassword', value)} autoComplete="new-password" errorId="err-confirmPassword" error={errors.confirmPassword} />
              </div>
              <div className="form-actions">
                <button className="button button--primary button--full" type="submit">Crear cuenta</button>
                <button className="text-button" type="button" onClick={() => switchMode('login')}>Ya tengo una cuenta</button>
              </div>
            </form>
          )}
        </div>
      </section>
    </main>
  )
}
