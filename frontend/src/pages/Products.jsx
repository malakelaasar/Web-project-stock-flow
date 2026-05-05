import { startTransition, useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ConfirmModal from '../components/ConfirmModal'
import EmptyState from '../components/EmptyState'
import StatusBadge from '../components/StatusBadge'
import SkeletonGrid from '../components/SkeletonGrid'
import { api, field, getErrorMessage, getStoredUser, num, str } from '../services/api'
import { useAppContext } from '../utils/appContext'
import { addActivity } from '../utils/activity'
import { extractArray, normalizeStatus } from '../utils/responseHelpers'

const PAGE_SIZE = 6

function highlightMatch(text, query) {
  const source = String(text || '')
  const q = String(query || '').trim()
  if (!q) return source
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`(${escaped})`, 'ig')
  const parts = source.split(regex)
  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={idx} className="mark-match">
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    ),
  )
}

function toCsvValue(v) {
  const s = String(v ?? '')
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

export default function Products() {
  const navigate = useNavigate()
  const { toast } = useAppContext()
  const user = getStoredUser()
  const role = String(user?.role || '').toLowerCase()
  const isSupervisor = role === 'supervisor'
  const isWarehouseManager = role === 'warehousemanager'
  const isProjectManager = role === 'projectmanager'
  const canEdit = isProjectManager || isWarehouseManager
  const canDelete = isProjectManager
  const canCreate = isProjectManager

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortBy, setSortBy] = useState('name')
  const [page, setPage] = useState(1)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/products')
      console.log("Products API response:", response.data)
      const products = extractArray(response)
      console.log("Extracted products:", products)
      setItems(products)
    } catch (e) {
      const message = getErrorMessage(e)
      setError(message)
      toast(message, 'error')
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    startTransition(() => {
      void load()
    })
  }, [load])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let next = items.filter((p) => {
      const name = String(p?.name ?? p?.Name ?? '').toLowerCase()
      const desc = String(p?.description ?? p?.Description ?? '').toLowerCase()
      const rawStatus = field(p, 'status', 'Status')
      const rawQuantity = field(p, 'quantity', 'Quantity')
      const normalizedStatus = normalizeStatus(rawStatus, rawQuantity)
      const statusMatch = statusFilter === 'All' ? true : normalizedStatus === statusFilter
      const searchMatch = !q || name.includes(q) || desc.includes(q)
      return searchMatch && statusMatch
    })
    next = [...next].sort((a, b) => {
      if (sortBy === 'price') return num(field(a, 'price', 'Price')) - num(field(b, 'price', 'Price'))
      if (sortBy === 'quantity') return num(field(a, 'quantity', 'Quantity')) - num(field(b, 'quantity', 'Quantity'))
      return str(field(a, 'name', 'Name')).localeCompare(str(field(b, 'name', 'Name')))
    })
    return next
  }, [items, query, sortBy, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pagedProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, currentPage])

  const exportCsv = () => {
    const headers = ['id', 'name', 'description', 'price', 'quantity', 'status', 'imageUrl']
    const rows = filtered.map((p) => {
      const rawStatus = field(p, 'status', 'Status')
      const rawQuantity = field(p, 'quantity', 'Quantity')
      const normalized = normalizeStatus(rawStatus, rawQuantity)
      return [
        field(p, 'id', 'Id') ?? '',
        str(field(p, 'name', 'Name'), 'Unnamed Product'),
        str(field(p, 'description', 'Description'), 'No description'),
        num(field(p, 'price', 'Price'), 0),
        num(field(p, 'quantity', 'Quantity'), 0),
        normalized,
        str(field(p, 'imageUrl', 'ImageUrl'), ''),
      ]
    })
    const csv =
      `${headers.join(',')}\n` +
      rows
        .map((row) => row.map((cell) => toCsvValue(cell)).join(','))
        .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'products-export.csv'
    a.click()
    URL.revokeObjectURL(url)
    toast('Products exported to CSV.', 'success')
  }

  const handleDelete = async () => {
    if (!pendingDelete?.id) return
    setDeleting(true)
    try {
      await api.delete(`/products/${pendingDelete.id}`)
      setItems((prev) => prev.filter((p) => String(p?.id ?? p?.Id) !== String(pendingDelete.id)))
      addActivity(`Product deleted: ${pendingDelete.name}`)
      toast('Product deleted successfully.', 'success')
      setPendingDelete(null)
    } catch (e) {
      const message = getErrorMessage(e)
      setError(message)
      toast(message, 'error')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <SkeletonGrid cards={6} type="product" />
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page__header page__header--split">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1>Products</h1>
          <p className="muted">Grid sourced from GET /api/products — search is client-side by name.</p>
        </div>
        <div className="toolbar">
          <input
            className="input"
            type="search"
            placeholder="Search by name…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            aria-label="Search products by name"
          />
          <select
            className="input"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="LowStock">Low Stock</option>
            <option value="OutOfStock">OutOfStock</option>
            <option value="Discontinued">Discontinued</option>
          </select>
          <select
            className="input"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value)
              setPage(1)
            }}
          >
            <option value="name">Sort: Name</option>
            <option value="price">Sort: Price</option>
            <option value="quantity">Sort: Quantity</option>
          </select>
          <button type="button" className="btn btn--ghost" onClick={exportCsv}>
            Export Products
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => navigate('/products/new')}
            disabled={!canCreate}
            title={!canCreate ? 'Only ProjectManager can create products' : 'Add new product'}
          >
            Add Product
          </button>
        </div>
      </div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      {!filtered.length ? (
        <EmptyState />
      ) : (
        <div className="product-grid">
          {pagedProducts.map((p, idx) => (
            <article key={String(p?.id ?? p?.Id ?? idx)} className="product-card">
              <header className="product-card__head">
                <h3 className="product-card__title">
                  {highlightMatch(str(field(p, 'name', 'Name'), 'Unnamed Product'), query)}
                </h3>
                <StatusBadge status={field(p, 'status', 'Status')} quantity={field(p, 'quantity', 'Quantity')} />
              </header>
              <div className="product-card__image-wrap">
                {field(p, 'imageUrl', 'ImageUrl') ? (
                  <img
                    className="product-card__image"
                    src={String(field(p, 'imageUrl', 'ImageUrl'))}
                    alt={str(field(p, 'name', 'Name'), 'Product image')}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <div className="product-card__placeholder">No image</div>
                )}
              </div>
              <p className="product-card__desc">{str(field(p, 'description', 'Description'), 'No description')}</p>
              <dl className="product-card__meta">
                <div>
                  <dt>Price</dt>
                  <dd>${num(field(p, 'price', 'Price'), 0).toLocaleString()}</dd>
                </div>
                <div>
                  <dt>Quantity</dt>
                  <dd>{num(field(p, 'quantity', 'Quantity'), 0)}</dd>
                </div>
              </dl>
              <footer className="product-card__actions">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => navigate(`/products/${field(p, 'id', 'Id')}`)}
                  title={isSupervisor ? 'Read-only details' : canEdit ? 'View / Edit' : 'View details'}
                >
                  View / Edit
                </button>
                <button
                  type="button"
                  className="btn btn--danger"
                  disabled={!canDelete}
                  title={!canDelete ? 'Only ProjectManager can delete products' : 'Delete product'}
                  onClick={() => setPendingDelete({ id: field(p, 'id', 'Id'), name: str(field(p, 'name', 'Name'), 'Product') })}
                >
                  Delete
                </button>
              </footer>
            </article>
          ))}
        </div>
      )}
      {filtered.length > 0 ? (
        <div className="pagination">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <div className="pagination__numbers">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1
              return (
                <button
                  key={p}
                  type="button"
                  className={`pagination__page ${p === currentPage ? 'pagination__page--active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      ) : null}
      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete Product?"
        message="Are you sure you want to remove this product? This action will soft delete the product."
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
