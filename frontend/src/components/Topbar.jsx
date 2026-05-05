import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearAuthStorage, getStoredUser } from '../services/api'
import { addActivity } from '../utils/activity'
import { useAppContext } from '../utils/appContext'
import { api, field, str } from '../services/api'
import { extractArray, normalizeStatus } from '../utils/responseHelpers'

export default function Topbar({ onMenuClick }) {
  const navigate = useNavigate()
  const { theme, setTheme, toast } = useAppContext()
  const user = getStoredUser()
  const name = user?.fullName || user?.name || user?.email || 'there'
  const role = user?.role || user?.roles?.[0] || 'Operator'
  const [openAlerts, setOpenAlerts] = useState(false)
  const [alerts, setAlerts] = useState([])

  useEffect(() => {
    let cancelled = false
    const loadAlerts = async () => {
      try {
        const response = await api.get('/products')
        const products = extractArray(response)
        const out = products.filter((p) => {
          const status = normalizeStatus(field(p, 'status', 'Status'), field(p, 'quantity', 'Quantity'))
          return status === 'OutOfStock'
        })
        const recent = [...products]
          .sort((a, b) => {
            const ad = new Date(field(a, 'createdAt', 'CreatedAt') || 0).getTime()
            const bd = new Date(field(b, 'createdAt', 'CreatedAt') || 0).getTime()
            return bd - ad
          })
          .slice(0, 3)
        const next = [
          ...out.slice(0, 3).map((p) => ({
            id: `out-${field(p, 'id', 'Id')}`,
            text: `Out of stock: ${str(field(p, 'name', 'Name'), 'Unnamed Product')}`,
          })),
          ...recent.map((p) => ({
            id: `new-${field(p, 'id', 'Id')}`,
            text: `Recently added: ${str(field(p, 'name', 'Name'), 'Unnamed Product')}`,
          })),
        ]
        if (!cancelled) setAlerts(next.slice(0, 6))
      } catch {
        if (!cancelled) setAlerts([])
      }
    }
    void loadAlerts()
    return () => {
      cancelled = true
    }
  }, [])

  const unreadCount = useMemo(() => alerts.length, [alerts])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const logout = () => {
    clearAuthStorage()
    addActivity('User logged out')
    toast('Logged out successfully. See you soon!', 'success')
    navigate('/login', { replace: true })
  }

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button type="button" className="topbar__menu" onClick={onMenuClick} aria-label="Open sidebar">
          ☰
        </button>
        <div>
          <p className="topbar__hello">Welcome, {name}</p>
          <p className="topbar__sub">Role: {role}</p>
        </div>
      </div>
      <div className="topbar__actions">
        <button
          type="button"
          className="btn btn--ghost btn--sm topbar__bell"
          onClick={() => setOpenAlerts((v) => !v)}
          aria-label="Open notifications"
        >
          🔔
          {unreadCount ? <span className="topbar__badge">{unreadCount}</span> : null}
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={toggleTheme}>
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
        <button type="button" className="btn btn--danger btn--sm" onClick={logout}>
          Logout
        </button>
      </div>
      {openAlerts ? (
        <div className="topbar__alerts panel">
          <h4>Notifications</h4>
          {!alerts.length ? (
            <p className="muted">No alerts right now.</p>
          ) : (
            <ul className="topbar__alerts-list">
              {alerts.map((a) => (
                <li key={a.id}>{a.text}</li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </header>
  )
}
