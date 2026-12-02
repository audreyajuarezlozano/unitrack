import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import Auth from './components/Auth'
import Calendar from './components/Calendar'
import Finance from './components/Finance'
import Icon from './components/Icon'
import Planning from './components/Planning'
import ProfileModal from './components/ProfileModal'
import Progress from './components/Progress'
import Tutorial from './components/Tutorial'
import UniTrackLogo from './components/UniTrackLogo'
import { applySemesterProgress, buildPlan, planPeriods, semesterCount } from './plan'
import { clearSession, getPlanLength, getSession, getShowCodes, getSummers, getSidebarCollapsed, getTutorialHidden, loadSavedPlan, savePlan, seedDemoUser, setSession, setSidebarCollapsed, setPlanLength, setShowCodes, setSummers, setTutorialHidden, updateProfile } from './lib/storage'
import type { AppView, Course, SessionUser } from './types'

const samePlan = (left: Course[], right: Course[]) => JSON.stringify(left) === JSON.stringify(right)

function App() {
  const [user, setUser] = useState<SessionUser | null>(() => {
    seedDemoUser()
    return getSession()
  })
  const [view, setView] = useState<AppView>('planeacion')
  const [courses, setCourses] = useState<Course[]>([])
  const [savedCourses, setSavedCourses] = useState<Course[] | null>(null)
  const [tutorialOpen, setTutorialOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [planLength, setPlanLengthState] = useState(0)
  const [summers, setSummersState] = useState<number[]>([])
  const [collapsed, setCollapsed] = useState(getSidebarCollapsed)
  const [showCodes, setShowCodesState] = useState(getShowCodes)
  const changeShowCodes = (show: boolean) => {
    setShowCodesState(show)
    setShowCodes(show)
  }
  const [saving, setSaving] = useState(false)
  const [reverting, setReverting] = useState(false)
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)

  useLayoutEffect(() => {
    if (!user) return
    const saved = loadSavedPlan(user.id, user.career)
    const initial = saved ?? buildPlan(user.career) ?? []
    setCourses(initial)
    setPlanLengthState(getPlanLength(user.id))
    setSummersState(getSummers(user.id))
    setSavedCourses(saved)
    setView('planeacion')
    const timer = window.setTimeout(() => setTutorialOpen(!getTutorialHidden(user.id)), 500)
    return () => window.clearTimeout(timer)
  // Solo se recarga el plan al entrar con otra cuenta; editar el perfil no debe borrar cambios sin guardar.
  }, [user?.id, user?.career]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const isDirty = useMemo(() => {
    const baseline = savedCourses ?? buildPlan(user?.career || '') ?? []
    return !samePlan(courses, baseline)
  }, [courses, savedCourses, user?.career])

  const changePlanLength = (length: number) => {
    if (!user) return
    setPlanLengthState(length)
    setPlanLength(user.id, length)
  }

  const changeSummers = (next: number[]) => {
    if (!user) return
    setSummersState(next)
    setSummers(user.id, next)
  }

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
        setToast({ kind: 'error', text: 'No se pudo guardar. Inténtalo de nuevo.' })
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
    setView('planeacion')
  }

  const toggleSidebar = () => {
    setCollapsed((current) => {
      setSidebarCollapsed(!current)
      return !current
    })
  }

  const confirmLogout = () => {
    clearSession()
    setLogoutOpen(false)
    setTutorialOpen(false)
    setUser(null)
    setCourses([])
    setSavedCourses(null)
  }

  if (!user) return <Auth onAuthenticated={authenticated} />

  const navItems: { id: AppView; label: string; icon: 'plan' | 'progress' | 'calendar' | 'finance' }[] = [
    { id: 'planeacion', label: 'Planeación', icon: 'plan' },
    { id: 'progreso', label: 'Progreso', icon: 'progress' },
    { id: 'calendario', label: 'Calendario', icon: 'calendar' },
    { id: 'finanzas', label: 'Finanzas', icon: 'finance' },
  ]

  return (
    <div className={`app-shell${collapsed ? ' is-collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-brand"><UniTrackLogo compact={collapsed} /></div>
        <nav className="main-nav" aria-label="Navegación principal" data-tutorial="main-navigation">
          {navItems.map((item) => (
            <button key={item.id} type="button" className={`nav-item ${view === item.id ? 'active' : ''}`} onClick={() => setView(item.id)} aria-current={view === item.id ? 'page' : undefined} title={collapsed ? item.label : undefined} aria-label={item.label}>
              <Icon name={item.icon} /><span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button className="sidebar-toggle" type="button" onClick={toggleSidebar} aria-expanded={!collapsed} title={collapsed ? 'Expandir menú' : undefined}>
            <Icon name="sidebar" /><span>{collapsed ? 'Expandir menú' : 'Contraer menú'}</span>
          </button>
          <div className="semester-mini" title={`Semestre ${user.semester}`}><span><span className="semester-mini__long">SEMESTRE</span><span className="semester-mini__short">SEM</span></span><strong>{user.semester.toString().padStart(2, '0')}</strong></div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="mobile-brand"><UniTrackLogo compact /><span>UniTrack</span></div>
          <div className="topbar-actions">
            <button className="help-button" type="button" onClick={openTutorial}><Icon name="help" /><span>Ayuda</span></button>
            <details className="user-menu" data-tutorial="user-menu">
              <summary><span className="avatar">{user.name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span className="user-summary"><strong>{user.name}</strong><small>{user.studentId}</small></span><Icon name="chevron" /></summary>
              <div className="user-popover">
                <strong>{user.name}</strong>
                <dl><div><dt>Carrera</dt><dd>{user.career}</dd></div><div><dt>Semestre</dt><dd>{user.semester}º</dd></div><div><dt>Beca</dt><dd>{user.scholarshipPercent}%</dd></div></dl>
                <button className="button button--secondary button--full" type="button" onClick={(event) => { event.currentTarget.closest('details')?.removeAttribute('open'); setProfileOpen(true) }}><Icon name="edit" />Editar perfil</button>
                <button className="button button--secondary button--full" type="button" onClick={() => setLogoutOpen(true)}><Icon name="logout" />Cerrar sesión</button>
              </div>
            </details>
          </div>
        </header>

        <main className="content">
          {view === 'planeacion' && (
            <Planning showCodes={showCodes} onShowCodesChange={changeShowCodes} summers={summers} onSummersChange={changeSummers} minSemesters={planLength} onMinSemestersChange={changePlanLength} courses={courses} onCoursesChange={setCourses} onSave={handleSave} onRevert={handleRevert} isDirty={isDirty} hasSaved={Boolean(savedCourses)} saving={saving} reverting={reverting} />
          )}
          {view === 'progreso' && <Progress showCodes={showCodes} onShowCodesChange={changeShowCodes} courses={courses} semester={user.semester} planLength={planLength} />}
          {view === 'calendario' && <Calendar />}
          {view === 'finanzas' && <Finance userId={user.id} career={user.career} scholarship={user.scholarship} scholarshipPercent={user.scholarshipPercent} semester={user.semester} scholarshipBySemester={user.scholarshipBySemester} courses={courses} maxSemester={Math.max(semesterCount(courses), planLength)} periods={planPeriods(courses, summers, planLength)} />}
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Navegación móvil">
        {navItems.map((item) => <button key={item.id} type="button" className={view === item.id ? 'active' : ''} onClick={() => setView(item.id)}><Icon name={item.icon} /><span>{item.label}</span></button>)}
      </nav>

      {profileOpen && (
        <ProfileModal
          user={user}
          maxSemester={Math.max(semesterCount(courses), planLength)}
          onClose={() => setProfileOpen(false)}
          onSave={(changes) => {
            const updated = updateProfile(user.id, changes)
            if (updated) {
              if (changes.semester !== user.semester) {
                // El avance de carrera cambió: las materias y el progreso se ajustan al nuevo semestre.
                const savedBase = applySemesterProgress(savedCourses ?? buildPlan(user.career) ?? [], changes.semester)
                savePlan(user.id, savedBase)
                setSavedCourses(savedBase)
                setCourses((current) => applySemesterProgress(current, changes.semester))
              }
              setUser(updated)
              setToast({ kind: 'success', text: 'Perfil actualizado' })
            }
            setProfileOpen(false)
          }}
        />
      )}

      <Tutorial open={tutorialOpen} onClose={closeTutorial} onNavigate={setView} />

      {logoutOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setLogoutOpen(false)}>
          <section className="modal-card modal-card--compact" role="dialog" aria-modal="true" aria-labelledby="logout-title">
            <button className="icon-button modal-close" type="button" aria-label="Cerrar" onClick={() => setLogoutOpen(false)}><Icon name="close" /></button>
            <div className="modal-icon"><Icon name="logout" size={26} /></div>
            <h2 id="logout-title">¿Cerrar sesión?</h2>
            <p>Tu planeación guardada seguirá disponible para la próxima vez.</p>
            <div className="modal-actions"><button className="button button--secondary" type="button" onClick={() => setLogoutOpen(false)}>Cancelar</button><button className="button button--primary" type="button" onClick={confirmLogout}>Cerrar sesión</button></div>
          </section>
        </div>
      )}

      {toast && <div className={`toast toast--${toast.kind}`} role="status"><span>{toast.kind === 'success' ? '✓' : '!'}</span>{toast.text}</div>}
    </div>
  )
}

export default App
