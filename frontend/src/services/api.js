import axios from 'axios'
import { getArrayFromResponse, unwrapData } from '../utils/responseHelpers'

const TOKEN_KEY = 'pms_jwt'
const USER_KEY = 'pms_user'

/**
 * Base URL for API calls.
 * - VITE_API_BASE_URL: always wins when set.
 * - Dev: default to same-origin `/api` so Vite's proxy avoids browser CORS.
 * - Prod build: direct backend URL unless VITE_API_BASE_URL is set.
 * - VITE_USE_PROXY=0 in dev: force full URL (needs CORS on the API for your dev origin).
 */
const explicitBase = import.meta.env.VITE_API_BASE_URL
const forceDirectInDev = import.meta.env.VITE_USE_PROXY === '0'
const rawBase =
  explicitBase ||
  (import.meta.env.DEV && !forceDirectInDev ? '/api' : 'http://localhost:5044/api')

export const apiBaseUrl = rawBase.replace(/\/$/, '')

export const api = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
})

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  if (!token) return
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    /* ignore */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* ignore */
  }
}

export function setStoredUser(user) {
  if (!user || typeof user !== 'object') return
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

export function clearAuthStorage() {
  clearToken()
  localStorage.removeItem(USER_KEY)
}

api.interceptors.request.use((config) => {
  const t = getToken()
  if (t) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${t}`
  }
  return config
})

/**
 * Normalizes common ASP.NET API envelopes:
 * - response.data
 * - { success, data }
 * - { data: { items: [] } }
 */
export function parseListResponse(response) {
  return getArrayFromResponse(response)
}

/** Unwraps typical `{ data: T }` / nested `{ data: { data: T } }` without breaking `{ items: [] }`. */
export function parsePayload(response) {
  return unwrapData(response?.data)
}

export function extractTokenFromLoginResponse(response) {
  const root = response?.data
  if (!root || typeof root !== 'object') return null

  const candidates = [
    root.token,
    root.accessToken,
    root.jwt,
    root.data?.token,
    root.data?.accessToken,
    root.data?.jwt,
    root.result?.token,
  ].filter(Boolean)

  const first = candidates.find((x) => typeof x === 'string' && x.length > 0)
  return first || null
}

export function getErrorMessage(error) {
  const d = error?.response?.data
  if (typeof d === 'string') return d
  if (d && typeof d === 'object') {
    if (typeof d.message === 'string') return d.message
    if (typeof d.title === 'string') return d.title
    if (typeof d.detail === 'string') return d.detail
    if (d.errors && typeof d.errors === 'object') {
      const firstKey = Object.keys(d.errors)[0]
      const arr = d.errors[firstKey]
      if (Array.isArray(arr) && arr[0]) return String(arr[0])
    }
  }
  if (error?.message) return error.message
  return 'Something went wrong'
}

/** Safe read for possibly PascalCase or camelCase API models (preserves false / 0). */
export function field(obj, ...names) {
  if (!obj || typeof obj !== 'object') return undefined
  for (const n of names) {
    if (Object.prototype.hasOwnProperty.call(obj, n)) {
      return obj[n]
    }
  }
  return undefined
}

export function str(v, fallback = '—') {
  if (v === undefined || v === null || v === '') return fallback
  return String(v)
}

export function num(v, fallback = 0) {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}
