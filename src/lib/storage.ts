/*
  Almacenamiento local (solo en este navegador).
  Es un proyecto de prueba: las contraseñas se guardan tal cual, sin cifrar.
  Cuando exista un servidor real, esta capa se sustituye por llamadas a la API.
*/
import { DEMO_USER } from '../data'
import { buildDemoPlan, buildPlan } from '../plan'
import { emptyFinanceData } from '../finance/pricing'
import type { FinanceData } from '../finance/pricing'
import type { Course, PlanEntry, SessionUser, StoredUser } from '../types'

const USERS_KEY = 'unitrack:users:v2'
const SESSION_KEY = 'unitrack:session:v2'
const PLAN_PREFIX = 'unitrack:plan:v2:'
const TUTORIAL_PREFIX = 'unitrack:tutorial-hidden:v1:'
const SIDEBAR_KEY = 'unitrack:sidebar-collapsed:v1'

export interface RegisterInput {
  name: string
  email: string
  studentId: string
  career: string
  semester: number
  scholarship: string
  scholarshipPercent: number
  password: string
}

export type RegisterResult =
  | { ok: true }
  | { ok: false; field: 'email' | 'studentId'; message: string }

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  window.localStorage.setItem(key, JSON.stringify(value))
}

function toSessionUser(user: StoredUser): SessionUser {
  const { password: _password, ...session } = user
  return session
}

export function getUsers(): StoredUser[] {
  const users = readJson<StoredUser[]>(USERS_KEY, [])
  return Array.isArray(users) ? users : []
}

/** Crea el usuario de prueba y su plan de ejemplo si todavía no existen en este navegador. */
export function seedDemoUser(): void {
  const users = getUsers()
  if (!users.some((user) => user.id === DEMO_USER.id)) writeJson(USERS_KEY, [...users, DEMO_USER])
  const plan = buildDemoPlan(DEMO_USER.career, DEMO_USER.semester)
  if (plan && !loadSavedPlan(DEMO_USER.id, DEMO_USER.career)) savePlan(DEMO_USER.id, plan)
}

/** Las reglas de cada campo se validan en el formulario; aquí solo se revisa que no se repitan. */
export function registerUser(input: RegisterInput): RegisterResult {
  const email = input.email.trim().toLowerCase()
  const studentId = input.studentId.trim()
  const users = getUsers()
  if (users.some((user) => user.email.toLowerCase() === email)) return { ok: false, field: 'email', message: 'Este correo ya está registrado.' }
  if (users.some((user) => user.studentId.toLowerCase() === studentId.toLowerCase())) return { ok: false, field: 'studentId', message: 'Esta matrícula ya está registrada.' }

  const user: StoredUser = { ...input, id: crypto.randomUUID(), name: input.name.trim(), email, studentId }
  writeJson(USERS_KEY, [...users, user])
  const plan = buildDemoPlan(user.career, user.semester)
  if (plan) savePlan(user.id, plan)
  return { ok: true }
}

export function login(email: string, password: string): SessionUser | null {
  const user = getUsers().find((candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase())
  return user && user.password === password ? toSessionUser(user) : null
}

/** Guarda los cambios del perfil (nombre, semestre, beca) en la lista de usuarios y en la sesión. */
export function updateProfile(userId: string, changes: Partial<Pick<StoredUser, 'name' | 'semester' | 'scholarship' | 'scholarshipPercent' | 'scholarshipBySemester'>>): SessionUser | null {
  const users = getUsers()
  const current = users.find((user) => user.id === userId)
  if (!current) return null
  const updated: StoredUser = { ...current, ...changes }
  writeJson(USERS_KEY, users.map((user) => (user.id === userId ? updated : user)))
  const session = toSessionUser(updated)
  writeJson(SESSION_KEY, session)
  return session
}

export function getSession(): SessionUser | null {
  return readJson<SessionUser | null>(SESSION_KEY, null)
}

export function setSession(user: SessionUser): void {
  writeJson(SESSION_KEY, user)
}

export function clearSession(): void {
  window.localStorage.removeItem(SESSION_KEY)
}

/** Devuelve el plan guardado del alumno: la definición de la carrera con sus cambios encima. */
export function loadSavedPlan(userId: string, career: string): Course[] | null {
  const entries = readJson<PlanEntry[] | null>(`${PLAN_PREFIX}${userId}`, null)
  const base = buildPlan(career)
  if (!Array.isArray(entries) || !base) return null
  const saved = new Map(entries.map((entry) => [entry.id, entry]))
  const position = new Map(entries.map((entry, index) => [entry.id, index]))
  const merged = base.map((course) => {
    const entry = saved.get(course.id)
    return entry ? { ...course, plannedSemester: entry.plannedSemester, status: entry.status, choice: entry.choice, english: entry.english, credits: course.elective === 'minor' && entry.credits ? entry.credits : course.credits } : course
  })
  // El orden guardado (arriba/abajo dentro de cada semestre) se respeta; lo que no estaba guardado queda al final.
  return merged.map((course, index) => ({ course, key: position.get(course.id) ?? entries.length + index })).sort((x, y) => x.key - y.key).map((item) => item.course)
}

/** Solo se guarda lo que el alumno puede cambiar; así el plan oficial se puede corregir sin perder su avance. */
export function savePlan(userId: string, plan: Course[]): void {
  const entries: PlanEntry[] = plan.map(({ id, plannedSemester, status, choice, credits, elective, english }) => ({ id, plannedSemester, status, ...(choice ? { choice } : {}), ...(english ? { english } : {}), ...(elective === 'minor' ? { credits } : {}) }))
  writeJson(`${PLAN_PREFIX}${userId}`, entries)
}

/** Semestres que el alumno agregó al plan (aunque estén vacíos todavía). */
export function getPlanLength(userId: string): number {
  const value = readJson<number>(`unitrack:plan-length:v1:${userId}`, 0)
  return Number.isFinite(value) ? value : 0
}

export function setPlanLength(userId: string, length: number): void {
  writeJson(`unitrack:plan-length:v1:${userId}`, length)
}

/** Veranos que el alumno agregó al plan (N + 0.5 = verano después del semestre N). */
export function getSummers(userId: string): number[] {
  const value = readJson<number[]>(`unitrack:summers:v1:${userId}`, [])
  return Array.isArray(value) ? value.filter((item) => Number.isFinite(item)) : []
}

export function setSummers(userId: string, summers: number[]): void {
  writeJson(`unitrack:summers:v1:${userId}`, summers)
}

/** Precios que el alumno confirmó (los manda la universidad por correo antes de cada semestre). */
export function getFinanceData(userId: string): FinanceData {
  const value = readJson<FinanceData | null>(`unitrack:finance:v1:${userId}`, null)
  return value && typeof value === 'object' && value.prices ? { ...emptyFinanceData(), ...value } : emptyFinanceData()
}

export function setFinanceData(userId: string, data: FinanceData): void {
  writeJson(`unitrack:finance:v1:${userId}`, data)
}

export function getTutorialHidden(userId: string): boolean {
  return readJson<boolean>(`${TUTORIAL_PREFIX}${userId}`, false) === true
}

export function setTutorialHidden(userId: string, hidden: boolean): void {
  writeJson(`${TUTORIAL_PREFIX}${userId}`, hidden)
}

/** Mostrar los códigos de las materias (útil para la carga de materias; apagado para no saturar la pantalla). */
export function getShowCodes(): boolean {
  return readJson<boolean>('unitrack:show-codes:v1', false) === true
}

export function setShowCodes(show: boolean): void {
  writeJson('unitrack:show-codes:v1', show)
}

export function getSidebarCollapsed(): boolean {
  return readJson<boolean>(SIDEBAR_KEY, false) === true
}

export function setSidebarCollapsed(collapsed: boolean): void {
  writeJson(SIDEBAR_KEY, collapsed)
}
