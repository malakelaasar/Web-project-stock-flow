import { useEffect, useState } from 'react'
import Loading from '../components/Loading'
import { api, field, getErrorMessage, parseListResponse, str } from '../services/api'
import { useAppContext } from '../utils/appContext'

function userName(u) {
  const direct = field(u, 'fullName', 'FullName', 'name', 'Name')
  if (direct) return str(direct)
  const first = field(u, 'firstName', 'FirstName')
  const last = field(u, 'lastName', 'LastName')
  const combined = [first, last].filter(Boolean).join(' ').trim()
  return str(combined || undefined, '—')
}

export default function Users() {
  const { toast } = useAppContext()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api.get('/users')
        const list = parseListResponse(res)
        if (!cancelled) setUsers(Array.isArray(list) ? list : [])
      } catch (e) {
        if (!cancelled) {
          const message = getErrorMessage(e)
          setError(message)
          toast(message, 'error')
          setUsers([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [toast])

  if (loading) {
    return (
      <div className="page">
        <Loading message="Loading users…" />
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Directory</p>
          <h1>Users</h1>
          <p className="muted">GET /api/users — tolerant to missing fields.</p>
        </div>
      </div>
      {error ? <div className="alert alert--error">{error}</div> : null}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Full name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={4} className="table__empty">
                  No users returned.
                </td>
              </tr>
            ) : (
              users.map((u, idx) => (
                <tr key={String(field(u, 'id', 'Id') ?? idx)}>
                  <td>{userName(u)}</td>
                  <td>{str(field(u, 'email', 'Email'))}</td>
                  <td>{str(field(u, 'role', 'Role', 'roleName', 'RoleName'))}</td>
                  <td>
                    <span className="badge badge--ghost">{str(field(u, 'status', 'Status', 'isActive'))}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="user-cards" aria-label="User cards (mobile)">
        {users.map((u, idx) => (
          <article key={String(field(u, 'id', 'Id') ?? idx)} className="user-card">
            <h3>{userName(u)}</h3>
            <p className="muted">{str(field(u, 'email', 'Email'))}</p>
            <dl className="user-card__meta">
              <div>
                <dt>Role</dt>
                <dd>{str(field(u, 'role', 'Role', 'roleName', 'RoleName'))}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{str(field(u, 'status', 'Status', 'isActive'))}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  )
}
