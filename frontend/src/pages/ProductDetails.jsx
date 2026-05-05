import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Loading from '../components/Loading'
import StatusBadge from '../components/StatusBadge'
import { api, field, getErrorMessage, getStoredUser, num, parsePayload, str } from '../services/api'
import { useAppContext } from '../utils/appContext'
import { addActivity } from '../utils/activity'

const STATUSES = ['Available', 'OutOfStock', 'Discontinued']

// Backend DTO expects `ProductStatus` enum.
// ASP.NET Core may bind enums more reliably from their numeric values,
// so we convert UI strings -> enum numbers on PATCH requests.
const STATUS_TO_ENUM_VALUE = {
  Available: 0,
  OutOfStock: 1,
  Discontinued: 2,
}

const ENUM_VALUE_TO_STATUS = {
  0: 'Available',
  1: 'OutOfStock',
  2: 'Discontinued',
}

export default function ProductDetails() {
  const { toast } = useAppContext()
  const user = getStoredUser()
  const role = String(user?.role || '').toLowerCase()
  const canUpdateStatus = role === 'projectmanager' || role === 'warehousemanager'
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('Available')
  const [patching, setPatching] = useState(false)
  const [patchErr, setPatchErr] = useState('')
  const [history, setHistory] = useState([])

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      if (!id) return
      setLoading(true)
      setError('')
      try {
        const res = await api.get(`/products/${id}`)
        const payload = parsePayload(res)
        if (!cancelled) {
          setProduct(payload && typeof payload === 'object' ? payload : null)
          const h = field(payload, 'history', 'History')
          setHistory(Array.isArray(h) ? h : [])
          const s = field(payload, 'status', 'Status')
          if (typeof s === 'string') {
            const exact = STATUSES.find((x) => x.toLowerCase() === s.toLowerCase())
            if (exact) setStatus(exact)
          }
          if (typeof s === 'number' && Object.prototype.hasOwnProperty.call(ENUM_VALUE_TO_STATUS, s)) {
            setStatus(ENUM_VALUE_TO_STATUS[s])
          }
        }
      } catch (e) {
        if (!cancelled) {
          setError(getErrorMessage(e))
          setProduct(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [id])

  const handleStatusSubmit = async (e) => {
    e.preventDefault()
    setPatchErr('')
    if (!canUpdateStatus) {
      const message = 'Your role has read-only access for status changes.'
      setPatchErr(message)
      toast(message, 'error')
      return
    }
    setPatching(true)
    try {
      const enumValue = STATUS_TO_ENUM_VALUE[status] ?? status
      await api.patch(`/products/${id}/status`, { Status: enumValue })
      addActivity(`Product status updated: ${status}`)
      toast('Product status updated.', 'success')
      const res = await api.get(`/products/${id}`)
      const payload = parsePayload(res)
      setProduct(payload && typeof payload === 'object' ? payload : product)
      const h = field(payload, 'history', 'History')
      setHistory(Array.isArray(h) ? h : [])
    } catch (err) {
      const message = getErrorMessage(err)
      setPatchErr(message)
      toast(message, 'error')
    } finally {
      setPatching(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <Loading message="Loading product…" />
      </div>
    )
  }

  if (error && !product) {
    return (
      <div className="page">
        <div className="alert alert--error">{error}</div>
        <button type="button" className="btn btn--ghost" onClick={() => navigate('/products')}>
          Back to products
        </button>
      </div>
    )
  }

  const name = str(field(product, 'name', 'Name'), 'Product')
  const description = str(field(product, 'description', 'Description'), '—')
  const price = num(field(product, 'price', 'Price'), 0)
  const quantity = num(field(product, 'quantity', 'Quantity'), 0)
  const rawStatus = field(product, 'status', 'Status')

  return (
    <div className="page page--narrow">
      <div className="page__header page__header--split">
        <div>
          <p className="eyebrow">Route /products/:id</p>
          <h1>{name}</h1>
          <p className="muted">GET /api/products/{id}</p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => navigate('/products')}>
          Back
        </button>
      </div>
      {error ? <div className="alert alert--error">{error}</div> : null}

      <div className="panel detail">
        <div className="detail__row">
          <span className="detail__label">Description</span>
          <p>{description}</p>
        </div>
        <div className="detail__grid">
          <div>
            <span className="detail__label">Price</span>
            <p className="detail__value">
              ${price.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <span className="detail__label">Quantity</span>
            <p className="detail__value">{quantity}</p>
          </div>
          <div>
            <span className="detail__label">Status</span>
            <p className="detail__value">
              <StatusBadge status={rawStatus} quantity={quantity} />
            </p>
          </div>
        </div>
      </div>

      <form className="panel form" onSubmit={handleStatusSubmit}>
        <h2 className="form__title">Update status</h2>
        <p className="muted">PATCH /api/products/{id}/status</p>
        <label className="field">
          <span>New status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={!canUpdateStatus || patching}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        {patchErr ? <div className="alert alert--error">{patchErr}</div> : null}
        <button type="submit" className="btn btn--primary" disabled={patching}>
          {patching ? 'Updating…' : canUpdateStatus ? 'Apply status' : 'Read-only role'}
        </button>
      </form>
      <section className="panel timeline">
        <h2>Product status history</h2>
        {!history.length ? (
          <p className="muted">No status history available for this product.</p>
        ) : (
          <ul className="timeline__list">
            {history.map((h, idx) => (
              <li key={String(field(h, 'id', 'Id') ?? idx)} className="timeline__item">
                <div>
                  {str(field(h, 'oldStatus', 'OldStatus'), 'Unknown')} →{' '}
                  {str(field(h, 'newStatus', 'NewStatus'), 'Unknown')}
                </div>
                <small>
                  {str(field(h, 'changedBy', 'ChangedBy', 'createdBy', 'CreatedBy'), 'System')} •{' '}
                  {str(field(h, 'changedAt', 'ChangedAt', 'createdAt', 'CreatedAt'), 'N/A')}
                </small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
