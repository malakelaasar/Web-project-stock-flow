import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, extractTokenFromLoginResponse, getErrorMessage, setStoredUser, setToken } from '../services/api'
import { useAppContext } from '../utils/appContext'
import { addActivity } from '../utils/activity'
import { getObjectFromResponse } from '../utils/responseHelpers'

const DEFAULT_EMAIL = 'admin@system.com'
const DEFAULT_PASSWORD = 'Admin@123'

/** Handles envelopes like response.data.data.token and similar nesting safely. */
function resolveLoginToken(response) {
  const fromHelper = extractTokenFromLoginResponse(response)
  if (fromHelper) return fromHelper

  const root = response?.data
  if (!root || typeof root !== 'object') return null

  const deep =
    root.data?.data?.token ??
    root.data?.token ??
    root.result?.token ??
    root.result?.data?.token

  return typeof deep === 'string' && deep.length > 0 ? deep : null
}

/** User fields may be one more `data` level deep after unwrapping. */
function resolveLoginUserPayload(response) {
  let payload = getObjectFromResponse(response, {})
  if (payload?.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    const inner = payload.data
    if (inner.email || inner.fullName || inner.id) {
      payload = { ...inner, ...payload }
    }
  }
  if (response?.data?.data && typeof response.data.data === 'object') {
    payload = { ...payload, ...response.data.data }
  }
  return payload && typeof payload === 'object' ? payload : {}
}

export default function Login() {
  const navigate = useNavigate()
  const { toast } = useAppContext()
  const [email, setEmail] = useState(DEFAULT_EMAIL)
  const [password, setPassword] = useState(DEFAULT_PASSWORD)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await api.post('/auth/login', { email, password })
      const token = resolveLoginToken(res)
      if (!token) {
        setError('Unable to read your session token. Please verify the API response.')
        return
      }
      const payload = resolveLoginUserPayload(res)
      setToken(token)
      setStoredUser({
        id: payload.id ?? null,
        email: payload.email || email,
        fullName: payload.fullName || payload.name || 'StockFlow user',
        role: payload.role || payload.roles?.[0] || 'Team member',
        claims: Array.isArray(payload.claims) ? payload.claims : [],
      })
      addActivity('User logged in')
      toast('Signed in successfully.', 'success')
      window.setTimeout(() => navigate('/dashboard', { replace: true }), 380)
    } catch (err) {
      const raw = getErrorMessage(err)
      const message = /401|403|invalid|unauthorized/i.test(raw) ? 'Invalid email or password' : raw
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="sf-login" data-page="login">
      <div className="sf-login__watermark" aria-hidden="true">
        S
      </div>

      <div className="sf-login__inner">
        <header className="sf-login__header">
          <h1 className="sf-login__title">Welcome back to StockFlow</h1>
        </header>

        <form className="sf-login__card" onSubmit={handleSubmit} noValidate>
          <label className="sf-login__field">
            <span className="sf-login__label">Email</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="sf-login__input"
              required
              disabled={submitting}
            />
          </label>

          <label className="sf-login__field">
            <span className="sf-login__label">Password</span>
            <div className="sf-login__password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="sf-login__input sf-login__input--password"
                required
                disabled={submitting}
              />
              <button
                type="button"
                className="sf-login__eye"
                onClick={() => setShowPassword((v) => !v)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                disabled={submitting}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <path d="M3 3l18 18M10.5 10.5a3 3 0 004.2 4.2M9.9 5.1A10.4 10.4 0 0112 5c4.2 0 7.8 2.6 9.3 6.4-1.5 3-4.1 5.2-7.2 6" />
                    <path d="M6.3 6.3C3.7 7.8 2 10.2 2 12c1.4 3.2 5 6 10 6 1.4 0 2.7-.2 3.9-.7" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </label>

          <div className="sf-login__row">
            <button type="button" className="sf-login__ghost-link" tabIndex={-1}>
              Forgot password?
            </button>
          </div>

          {error ? (
            <p className="sf-login__error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="sf-login__submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Log in'}
          </button>
        </form>

        <p className="sf-login__footer">Manage products smarter.</p>
      </div>
    </div>
  )
}
