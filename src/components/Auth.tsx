import { FormEvent, useState } from 'react'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../env'
import { login, registerUser } from '../lib/storage'
import type { SessionUser } from '../types'
import UniTrackLogo from './UniTrackLogo'

interface AuthProps {
  onAuthenticated: (user: SessionUser) => void
}

type FieldErrors = Partial<Record<string, string>>

const initialForm = {
  name: '',
  email: '',
  studentId: '',
  career: 'Diseño Multimedia',
  semester: '1',
  scholarship: 'Sin beca',
  scholarshipPercent: '0',
  password: '',
  confirmPassword: '',
}

function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null
  return <span id={id} className="field-error" role="alert">{children}</span>
}

export default function Auth({ onAuthenticated }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState(DEMO_EMAIL)
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [loginError, setLoginError] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState<FieldErrors>({})

  const switchMode = (next: 'login' | 'register') => {
    setMode(next)
    setLoginError('')
    setErrors({})
  }

  const submitLogin = async (event: FormEvent) => {
    event.preventDefault()
    setLoginError('')
    if (!email.trim() || !password) {
      setLoginError('Escribe tu correo institucional y contraseña.')
      return
    }
    setLoading(true)
    const user = await login(email, password)
    setLoading(false)
    if (!user) {
      setLoginError('Los datos no coinciden. Revisa el correo y la contraseña.')
      return
    }
    onAuthenticated(user)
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
    if (!form.career) next.career = 'Selecciona una carrera.'
    const percent = Number(form.scholarshipPercent)
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) next.scholarshipPercent = 'El porcentaje debe estar entre 0 y 100.'
    if (form.scholarship === 'Sin beca' && percent !== 0) next.scholarshipPercent = 'Sin beca corresponde a 0%.'
    if (form.scholarship !== 'Sin beca' && percent === 0) next.scholarshipPercent = 'Indica un porcentaje mayor a 0.'
    if (form.password.length < 8 || !/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password) || !/\d/.test(form.password)) {
      next.password = 'Usa al menos 8 caracteres, mayúscula, minúscula y número.'
    }
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Las contraseñas no coinciden.'
    return next
  }

  const submitRegister = async (event: FormEvent) => {
    event.preventDefault()
    const next = validateRegister()
    setErrors(next)
    if (Object.keys(next).length) return
    setLoading(true)
    const result = await registerUser({
      name: form.name.trim(),
      email: form.email.trim(),
      studentId: form.studentId.trim(),
      career: form.career,
      semester: Number(form.semester),
      scholarship: form.scholarship,
      scholarshipPercent: Number(form.scholarshipPercent),
      password: form.password,
    })
    setLoading(false)
    if (!result.ok) {
      setErrors((current) => ({ ...current, [result.field || 'form']: result.message || 'No fue posible crear la cuenta.' }))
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
      if (field === 'scholarship' && value === 'Sin beca') next.scholarshipPercent = '0'
      return next
    })
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  return (
    <main className="auth-page">
      <section className="auth-visual" aria-label="Presentación de UniTrack">
        <UniTrackLogo inverse />
        <div className="auth-campus-art" aria-hidden="true"><span>ANÁHUAC</span><i /><b /></div>
        <div className="auth-visual-copy">
          <span className="eyebrow light">Universidad Anáhuac Cancún</span>
          <h1>Tu trayectoria<br />comienza aquí.</h1>
          <p>Planea tu semestre, consulta fechas clave y administra tu colegiatura desde un solo lugar.</p>
          <button className="auth-promo-button" type="button">Conoce la vida universitaria</button>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <header className="auth-header">
            <div className="mobile-brand"><UniTrackLogo compact /><span>UniTrack</span></div>
            <span className="eyebrow">Seguimiento de tu trayectoria académica</span>
            <h2>{mode === 'login' ? 'Bienvenido de vuelta' : 'Crea tu cuenta'}</h2>
            <p>{mode === 'login' ? 'Ingresa con tus credenciales institucionales.' : 'Completa tus datos para configurar tu perfil académico.'}</p>
          </header>

          {mode === 'login' ? (
            <form className="form-stack" onSubmit={submitLogin} noValidate>
              {confirmation && <div className="alert success" role="status">{confirmation}</div>}
              <label className="field">
                <span>Correo institucional</span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="nombre@anahuac.mx" />
              </label>
              <label className="field">
                <span>Contraseña</span>
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
              </label>
              {loginError && <div className="alert error" role="alert">{loginError}</div>}
              <button className="button primary full" type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Verificando</> : 'Iniciar sesión'}</button>
              <button className="text-button" type="button" onClick={() => switchMode('register')}>Crear cuenta</button>
              <aside className="demo-note">
                <div className="demo-icon" aria-hidden="true">✓</div>
                <div><strong>Acceso institucional</strong><span>Usa las credenciales asignadas para esta demostración.</span></div>
              </aside>
            </form>
          ) : (
            <form className="register-form" onSubmit={submitRegister} noValidate>
              <div className="form-grid">
                <label className="field span-2"><span>Nombre completo</span><input value={form.name} onChange={(e) => update('name', e.target.value)} aria-describedby="err-name" /><FieldError id="err-name">{errors.name}</FieldError></label>
                <label className="field"><span>Correo institucional</span><input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="nombre@anahuac.mx" aria-describedby="err-email" /><FieldError id="err-email">{errors.email}</FieldError></label>
                <label className="field"><span>Matrícula</span><input value={form.studentId} onChange={(e) => update('studentId', e.target.value)} aria-describedby="err-studentId" /><FieldError id="err-studentId">{errors.studentId}</FieldError></label>
                <label className="field"><span>Carrera</span><select value={form.career} onChange={(e) => update('career', e.target.value)}><option>Diseño Multimedia</option><option>Arquitectura</option><option>Comunicación</option></select><FieldError id="err-career">{errors.career}</FieldError></label>
                <label className="field"><span>Semestre</span><select value={form.semester} onChange={(e) => update('semester', e.target.value)}>{Array.from({ length: 10 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}º semestre</option>)}</select></label>
                <label className="field"><span>Beca</span><select value={form.scholarship} onChange={(e) => update('scholarship', e.target.value)}><option>Sin beca</option><option>Académica</option><option>Deportiva</option><option>Socioeconómica</option></select></label>
                <label className="field"><span>Porcentaje de beca</span><div className="input-suffix"><input type="number" min="0" max="100" value={form.scholarshipPercent} onChange={(e) => update('scholarshipPercent', e.target.value)} disabled={form.scholarship === 'Sin beca'} aria-describedby="err-scholarshipPercent" /><span>%</span></div><FieldError id="err-scholarshipPercent">{errors.scholarshipPercent}</FieldError></label>
                <label className="field"><span>Contraseña</span><input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} autoComplete="new-password" aria-describedby="err-password" /><FieldError id="err-password">{errors.password}</FieldError></label>
                <label className="field"><span>Confirmar contraseña</span><input type="password" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} autoComplete="new-password" aria-describedby="err-confirmPassword" /><FieldError id="err-confirmPassword">{errors.confirmPassword}</FieldError></label>
              </div>
              {errors.form && <div className="alert error" role="alert">{errors.form}</div>}
              <button className="button primary full" type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Creando cuenta</> : 'Crear cuenta'}</button>
              <button className="text-button" type="button" onClick={() => switchMode('login')}>Ya tengo una cuenta</button>
            </form>
          )}
          <p className="legal-note">UniTrack · Seguimiento de tu trayectoria académica</p>
        </div>
      </section>
    </main>
  )
}
