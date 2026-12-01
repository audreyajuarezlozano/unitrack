import { createExamplePlan } from '../data'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../env'
import type { Course, SessionUser, StoredUser } from '../types'

const USERS_KEY = 'unitrack:users:v1'
const SESSION_KEY = 'unitrack:session:v1'
const PLAN_PREFIX = 'unitrack:plan:v1:'
const TUTORIAL_PREFIX = 'unitrack:tutorial-hidden:v1:'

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
  | { ok: false; field?: keyof RegisterInput | 'confirmPassword'; message: string }

function localStore(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function readJson<T>(key: string, fallback: T): T {
  const value = localStore()?.getItem(key)
  if (!value) return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  const storage = localStore()
  if (!storage) throw new Error('El almacenamiento local no está disponible')
  storage.setItem(key, JSON.stringify(value))
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function newSalt(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return bytesToHex(bytes)
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const encoded = new TextEncoder().encode(`${salt}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', encoded)
  return bytesToHex(new Uint8Array(digest))
}

function toSessionUser(user: StoredUser): SessionUser {
  const { passwordHash: _passwordHash, passwordSalt: _passwordSalt, ...session } = user
  return session
}

export function getUsers(): StoredUser[] {
  const users = readJson<StoredUser[]>(USERS_KEY, [])
  return Array.isArray(users) ? users : []
}

export async function seedDemoUser(): Promise<void> {
  if (!DEMO_EMAIL || !DEMO_PASSWORD) return
  const users = getUsers()
  if (users.some((user) => user.email.toLowerCase() === DEMO_EMAIL.toLowerCase())) return

  const passwordSalt = newSalt()
  const demo: StoredUser = {
    id: 'demo-user',
    name: 'Mariana Torres',
    email: DEMO_EMAIL,
    studentId: '00345678',
    career: 'Diseño Multimedia',
    semester: 4,
    scholarship: 'Académica',
    scholarshipPercent: 35,
    passwordSalt,
    passwordHash: await hashPassword(DEMO_PASSWORD, passwordSalt),
  }
  writeJson(USERS_KEY, [...users, demo])
  if (!loadSavedPlan(demo.id)) savePlan(demo.id, createExamplePlan())
}

export async function registerUser(input: RegisterInput): Promise<RegisterResult> {
  const normalized = {
    ...input,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    studentId: input.studentId.trim(),
    career: input.career.trim(),
    scholarship: input.scholarship.trim(),
  }

  if (!normalized.name) return { ok: false, field: 'name', message: 'Ingresa tu nombre.' }
  if (!/^[^\s@]+@(?:anahuac\.mx|anahuac\.edu\.mx)$/i.test(normalized.email)) return { ok: false, field: 'email', message: 'Ingresa un correo institucional válido.' }
  if (!normalized.studentId) return { ok: false, field: 'studentId', message: 'Ingresa tu matrícula.' }
  if (!normalized.career) return { ok: false, field: 'career', message: 'Selecciona tu carrera.' }
  if (!Number.isInteger(normalized.semester) || normalized.semester < 1 || normalized.semester > 12) return { ok: false, field: 'semester', message: 'Selecciona un semestre válido.' }
  if (!Number.isFinite(normalized.scholarshipPercent) || normalized.scholarshipPercent < 0 || normalized.scholarshipPercent > 100) return { ok: false, field: 'scholarshipPercent', message: 'El porcentaje debe estar entre 0 y 100.' }
  if (normalized.password.length < 8) return { ok: false, field: 'password', message: 'Usa al menos 8 caracteres.' }

  const users = getUsers()
  if (users.some((user) => user.email.toLowerCase() === normalized.email)) return { ok: false, field: 'email', message: 'Este correo ya está registrado.' }
  if (users.some((user) => user.studentId.toLowerCase() === normalized.studentId.toLowerCase())) return { ok: false, field: 'studentId', message: 'Esta matrícula ya está registrada.' }

  const passwordSalt = newSalt()
  const { password, ...profile } = normalized
  const user: StoredUser = {
    id: crypto.randomUUID(),
    ...profile,
    passwordSalt,
    passwordHash: await hashPassword(password, passwordSalt),
  }
  writeJson(USERS_KEY, [...users, user])
  savePlan(user.id, createExamplePlan().map((course) => ({ ...course, status: 'pendiente', selected: false })))
  return { ok: true }
}

export async function login(email: string, password: string): Promise<SessionUser | null> {
  const user = getUsers().find((candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase())
  if (!user) return null
  const attemptedHash = await hashPassword(password, user.passwordSalt)
  return attemptedHash === user.passwordHash ? toSessionUser(user) : null
}

export function getSession(): SessionUser | null {
  return readJson<SessionUser | null>(SESSION_KEY, null)
}

export function setSession(user: SessionUser): void {
  writeJson(SESSION_KEY, user)
}

export function clearSession(): void {
  localStore()?.removeItem(SESSION_KEY)
}

export function loadSavedPlan(userId: string): Course[] | null {
  const plan = readJson<Course[] | null>(`${PLAN_PREFIX}${userId}`, null)
  return Array.isArray(plan) ? plan.map((course) => ({ ...course })) : null
}

export function savePlan(userId: string, plan: Course[]): void {
  writeJson(`${PLAN_PREFIX}${userId}`, plan.map((course) => ({ ...course })))
}

export function getTutorialHidden(userId: string): boolean {
  return readJson<boolean>(`${TUTORIAL_PREFIX}${userId}`, false) === true
}

export function setTutorialHidden(userId: string, hidden: boolean): void {
  writeJson(`${TUTORIAL_PREFIX}${userId}`, hidden)
}
