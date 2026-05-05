import { field, str, num } from '../services/api'

export default function ProductCard({ product, onView, onDelete }) {
  if (!product || typeof product !== 'object') return null

  const id = field(product, 'id', 'Id')
  const name = str(field(product, 'name', 'Name'), 'Untitled')
  const description = str(field(product, 'description', 'Description'), 'No description')
  const price = num(field(product, 'price', 'Price'), 0)
  const quantity = num(field(product, 'quantity', 'Quantity'), 0)
  const status = field(product, 'status', 'Status')

  const statusClass =
    status === 'Available' || status === 'available'
      ? 'badge badge--ok'
      : status === 'OutOfStock' || status === 'outOfStock'
        ? 'badge badge--warn'
        : status === 'Discontinued' || status === 'discontinued'
          ? 'badge badge--muted'
          : 'badge'

  return (
    <article className="product-card">
      <div className="product-card__glow" aria-hidden />
      <header className="product-card__head">
        <h3 className="product-card__title">{name}</h3>
        {status != null && status !== '' && (
          <span className={statusClass}>{str(status, '')}</span>
        )}
      </header>
      <p className="product-card__desc">{description}</p>
      <dl className="product-card__meta">
        <div>
          <dt>Price</dt>
          <dd>${price.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</dd>
        </div>
        <div>
          <dt>Qty</dt>
          <dd>{quantity}</dd>
        </div>
      </dl>
      <footer className="product-card__actions">
        <button type="button" className="btn btn--ghost" onClick={() => onView?.(id)}>
          View / Edit
        </button>
        <button type="button" className="btn btn--danger" onClick={() => onDelete?.(id, name)}>
          Delete
        </button>
      </footer>
    </article>
  )
}
