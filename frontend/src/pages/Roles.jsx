import { useEffect, useState } from 'react'
import Loading from '../components/Loading'
import { api, field, getErrorMessage, parseListResponse, parsePayload, str } from '../services/api'
import { useAppContext } from '../utils/appContext'

function normalizeClaims(payload) {
  if (Array.isArray(payload)) return payload
  if (payload && typeof payload === 'object' && Array.isArray(payload.items)) return payload.items
  if (payload && typeof payload === 'object' && Array.isArray(payload.claims)) return payload.claims
  return []
}

export default function Roles() {
  const { toast } = useAppContext()
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [claims, setClaims] = useState([])
  const [claimsLoading, setClaimsLoading] = useState(false)
  const [claimsError, setClaimsError] = useState('')

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api.get('/roles')
        const list = parseListResponse(res)
        if (!cancelled) setRoles(Array.isArray(list) ? list : [])
      } catch (e) {
        if (!cancelled) {
          const message = getErrorMessage(e)
          setError(message)
          toast(message, 'error')
          setRoles([])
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

  const selectRole = async (role) => {
    const id = field(role, 'id', 'Id')
    if (id == null) return
    setSelectedId(String(id))
    setClaims([])
    setClaimsError('')
    setClaimsLoading(true)
    try {
      const res = await api.get(`/roles/${id}/claims`)
      const payload = parsePayload(res)
      setClaims(normalizeClaims(payload))
    } catch (e) {
      const message = getErrorMessage(e)
      setClaimsError(message)
      toast(message, 'error')
    } finally {
      setClaimsLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <Loading message="Loading roles…" />
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Authorization</p>
          <h1>Roles</h1>
          <p className="muted">GET /api/roles — click a role to load GET /api/roles/:id/claims.</p>
        </div>
      </div>
      {error ? <div className="alert alert--error">{error}</div> : null}

      <div className="roles-layout">
        <div className="role-grid">
          {roles.length === 0 ? (
            <p className="muted">No roles returned.</p>
          ) : (
            roles.map((r, idx) => {
              const id = field(r, 'id', 'Id')
              const rid = id != null ? String(id) : String(idx)
              const active = selectedId === rid
              return (
                <button
                  key={rid}
                  type="button"
                  className={`role-card ${active ? 'role-card--active' : ''}`}
                  onClick={() => selectRole(r)}
                >
                  <span className="role-card__shine" aria-hidden />
                  <h3>{str(field(r, 'name', 'Name', 'roleName', 'RoleName'), 'Role')}</h3>
                  <p className="muted">{str(field(r, 'description', 'Description'), 'Tap to inspect claims')}</p>
                </button>
              )
            })
          )}
        </div>

        <aside className="claims-panel panel">
          <h2>Claims</h2>
          {!selectedId ? <p className="muted">Select a role to view claims.</p> : null}
          {claimsLoading ? <Loading message="Fetching claims…" /> : null}
          {claimsError ? <div className="alert alert--error">{claimsError}</div> : null}
          {!claimsLoading && selectedId && !claimsError ? (
            claims.length === 0 ? (
              <p className="muted">No claims returned for this role.</p>
            ) : (
              <ul className="claims-list">
                {claims.map((c, i) => (
                  <li key={i} className="claims-list__item">
                    <div className="claims-list__type">
                      {str(field(c, 'type', 'Type', 'claimType', 'ClaimType'), 'type')}
                    </div>
                    <div className="claims-list__value">
                      {str(field(c, 'value', 'Value', 'claimValue', 'ClaimValue'), 'value')}
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : null}
        </aside>
      </div>
    </div>
  )
}
