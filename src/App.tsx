import { useEffect, useMemo, useState } from 'react'
import Auth from './components/Auth'
import Calendar from './components/Calendar'
import Finance from './components/Finance'
import Icon from './components/Icon'
import Planning from './components/Planning'
import Progress from './components/Progress'
import Tutorial from './components/Tutorial'
import UniTrackLogo from './components/UniTrackLogo'
import { getDefaultPlan } from './data'
import { clearSession, getSession, getTutorialHidden, loadSavedPlan, savePlan, seedDemoUser, setSession, setTutorialHidden } from './lib/storage'
import type { AppView, Course, SessionUser } from './types'

const samePlan = (left: Course[], right: Course[]) => JSON.stringify(left) === JSON.stringify(right)

function App() {
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState<SessionUser | null>(null)
  const [view, setView] = useState<AppView>('planeacion')
  const [courses, setCourses] = useState<Course[]>([])
  const [savedCourses, setSavedCourses] = useState<Course[] | null>(null)
  const [tutorialOpen, setTutorialOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [reverting, setReverting] = useState(false)
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    seedDemoUser().finally(() => {
      const active = getSession()
      setUser(active)
      setReady(true)
    })
  }, [])

  useEffect(() => {
    if (!user) return
    const saved = loadSavedPlan(user.id)
    const initial = saved ?? getDefaultPlan(user.career) ?? []
    setCourses(initial)
    setSavedCourses(saved)
    setView('planeacion')
    const timer = window.setTimeout(() => setTutorialOpen(!getTutorialHidden(user.id)), 500)
    return () => window.clearTimeout(timer)
  }, [user])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const isDirty = useMemo(() => {
    const baseline = savedCourses ?? getDefaultPlan(user?.career || '') ?? []
    return !samePlan(courses, baseline)
  }, [courses, savedCourses, user?.career])

  const authenticated = (nextUser: SessionUser) => {
    setSession(nextUser)
    setUser(nextUser)
  }

  const handleSave = () => {
    if (!user || !isDirty) return
    setSaving(true)
    window.setTimeout(() => {
      try {
        savePlan(user.id, courses)
        setSavedCourses(structuredClone(courses))
        setToast({ kind: 'success', text: 'Guardado' })
      } catch {
        setToast({ kind: 'error', text: 'Error al momento de guardar. Intente de nuevo' })
      } finally {
        setSaving(false)
      }
    }, 450)
  }

  const handleRevert = () => {
    if (!savedCourses || !isDirty) return
    setReverting(true)
    window.setTimeout(() => {
      setCourses(structuredClone(savedCourses))
      setReverting(false)
    }, 550)
  }

  const openTutorial = () => {
    setView('planeacion')
    window.setTimeout(() => setTutorialOpen(true), 40)
  }

  const closeTutorial = (neverShow: boolean, completed = false) => {
    if (user && (neverShow || completed)) setTutorialHidden(user.id, true)
    setTutorialOpen(false)
  }

  const confirmLogout = () => {
    clearSession()
    setLogoutOpen(false)
    setTutorialOpen(false)
    setUser(null)
    setCourses([])
    setSavedCourses(null)
  }

  if (!ready) {
    return <main className="app-loading"><UniTrackLogo compact /><span className="spinner dark" /><p>Preparando UniTrack…</p></main>
  }
  if (!user) return <Auth onAuthenticated={authenticated} />

  const navItems: { id: AppView; label: string; icon: 'plan' | 'progress' | 'calendar' | 'finance' }[] = [
    { id: 'planeacion', label: 'Planeación', icon: 'plan' },
    { id: 'progreso', label: 'Progreso', icon: 'progress' },
    { id: 'calendario', label: 'Calendario', icon: 'calendar' },
    { id: 'finanzas', label: 'Finanzas', icon: 'finance' },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand"><UniTrackLogo /><small>Trayectoria académica</small></div>
        <nav className="main-nav" aria-label="Navegación principal" data-tutorial="main-navigation">
          <span className="nav-label">Principal</span>
          {navItems.map((item) => (
            <button key={item.id} type="button" className={`nav-item ${view === item.id ? 'active' : ''}`} onClick={() => setView(item.id)} aria-current={view === item.id ? 'page' : undefined}>
              <Icon name={item.icon} /><span>{item.label}</span>{view === item.id && <i />}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot"><div className="semester-mini"><span>SEM</span><strong>{user.semester.toString().padStart(2, '0')}</strong><small>Periodo actual</small></div></div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="mobile-brand"><UniTrackLogo compact /><span>UniTrack</span></div>
          <div className="topbar-actions">
            <button className="help-button" type="button" onClick={openTutorial}><Icon name="help" /><span>Ayuda</span></button>
            <details className="user-menu">
              <summary><span className="avatar">{user.name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span className="user-summary"><strong>{user.name}</strong><small>{user.studentId}</small></span><Icon name="chevron" /></summary>
              <div className="user-popover">
                <span className="eyebrow">Información del estudiante</span>
                <strong>{user.name}</strong>
                <dl><div><dt>Carrera</dt><dd>{user.career}</dd></div><div><dt>Semestre</dt><dd>{user.semester}º</dd></div><div><dt>Beca</dt><dd>{user.scholarshipPercent}%</dd></div></dl>
                <button className="logout-button" type="button" onClick={() => setLogoutOpen(true)}><Icon name="logout" />Cerrar sesión</button>
              </div>
            </details>
          </div>
        </header>

        <main className="content">
          {view === 'planeacion' && (
            <Planning courses={courses} onCoursesChange={setCourses} onViewProgress={() => setView('progreso')} onSave={handleSave} onRevert={handleRevert} isDirty={isDirty} hasSaved={Boolean(savedCourses)} saving={saving} reverting={reverting} />
          )}
          {view === 'progreso' && <Progress courses={courses} onBack={() => setView('planeacion')} />}
          {view === 'calendario' && <Calendar />}
          {view === 'finanzas' && <Finance scholarship={user.scholarship} scholarshipPercent={user.scholarshipPercent} />}
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Navegación móvil">
        {navItems.map((item) => <button key={item.id} type="button" className={view === item.id ? 'active' : ''} onClick={() => setView(item.id)}><Icon name={item.icon} /><span>{item.label}</span></button>)}
      </nav>

      <Tutorial open={tutorialOpen} onClose={closeTutorial} />

      {logoutOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setLogoutOpen(false)}>
          <section className="modal-card compact" role="dialog" aria-modal="true" aria-labelledby="logout-title">
            <button className="icon-button modal-close" type="button" aria-label="Cerrar" onClick={() => setLogoutOpen(false)}><Icon name="close" /></button>
            <div className="modal-icon"><Icon name="logout" size={26} /></div>
            <h2 id="logout-title">¿Cerrar sesión?</h2>
            <p>Tu planeación guardada seguirá disponible para la próxima vez.</p>
            <div className="modal-actions"><button className="button ghost" type="button" onClick={() => setLogoutOpen(false)}>Cancelar</button><button className="button danger" type="button" onClick={confirmLogout}>Cerrar sesión</button></div>
          </section>
        </div>
      )}

      {toast && <div className={`toast ${toast.kind}`} role="status"><span>{toast.kind === 'success' ? '✓' : '!'}</span>{toast.text}</div>}
    </div>
  )
}

export default App
