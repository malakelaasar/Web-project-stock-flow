import { normalizeStatus } from '../utils/responseHelpers'

export default function StatusBadge({ status, quantity }) {
  const normalized = normalizeStatus(status, quantity)

  const label =
    normalized === 'Available'
      ? 'Available'
      : normalized === 'LowStock'
        ? 'Low Stock'
        : normalized === 'OutOfStock'
          ? 'Out of Stock'
          : normalized === 'Discontinued'
            ? 'Discontinued'
            : 'Unknown'

  const cls =
    normalized === 'Available'
      ? 'badge badge--ok'
      : normalized === 'LowStock'
        ? 'badge badge--warn'
        : normalized === 'OutOfStock'
          ? 'badge badge--danger'
          : normalized === 'Discontinued'
            ? 'badge badge--muted'
            : 'badge badge--ghost'

  return <span className={cls}>{label}</span>
}
