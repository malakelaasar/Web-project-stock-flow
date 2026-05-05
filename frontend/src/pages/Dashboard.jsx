import { useEffect, useState } from 'react'
import StatCard from '../components/StatCard'
import SkeletonGrid from '../components/SkeletonGrid'
import { api, field, getErrorMessage, getStoredUser, num } from '../services/api'
import { getActivities } from '../utils/activity'
import { extractArray, extractStatistics, normalizeStatus } from '../utils/responseHelpers'

function computeProductCounts(products) {
  const counts = {
    totalItems: 0,
    totalProducts: Array.isArray(products) ? products.length : 0,
    availableProducts: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
    discontinuedProducts: 0,
  }

  for (const p of products || []) {
    const rawStatus = field(p, 'status', 'Status')
    const rawQty = field(p, 'quantity', 'Quantity')
    const quantity = num(rawQty, 0)
    const normalized = normalizeStatus(rawStatus, rawQty)

    if (normalized === 'Available') {
      counts.availableProducts++
      counts.totalItems += quantity
    }
    else if (normalized === 'LowStock') counts.lowStockProducts++
    else if (normalized === 'OutOfStock') counts.outOfStockProducts++
    else if (normalized === 'Discontinued') counts.discontinuedProducts++
  }

  return counts
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activities] = useState(() => getActivities().slice(0, 5))
  const user = getStoredUser()

  useEffect(() => {
    let cancelled = false

    const run = async () => {
      setLoading(true)
      setError('')

      try {
        const statsRes = await api.get('/statistics')
        console.log("Statistics API response:", statsRes.data)
        const extractedStats = extractStatistics(statsRes)
        console.log("Extracted statistics:", extractedStats)

        const missingProductStats =
          extractedStats?.totalItems === undefined ||
          extractedStats?.totalProducts === undefined ||
          extractedStats?.availableProducts === undefined ||
          extractedStats?.lowStockProducts === undefined ||
          extractedStats?.outOfStockProducts === undefined ||
          extractedStats?.discontinuedProducts === undefined

        if (missingProductStats) {
          const productsRes = await api.get('/products')
          console.log("Products API response:", productsRes.data)
          const products = extractArray(productsRes)
          console.log("Extracted products:", products)

          const counts = computeProductCounts(products)
          if (!cancelled) setStats({ ...extractedStats, ...counts })
        } else {
          if (!cancelled) setStats(extractedStats)
        }
      } catch (e) {
        // If statistics fails, fallback to products-only calculations.
        try {
          const productsRes = await api.get('/products')
          console.log("Products API response:", productsRes.data)
          const products = extractArray(productsRes)
          console.log("Extracted products:", products)

          const counts = computeProductCounts(products)
          if (!cancelled) setStats(counts)
        } catch (productsError) {
          if (!cancelled) setError(getErrorMessage(productsError))
        }

        if (!cancelled) setError(getErrorMessage(e))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [])

  const safeStats = stats || {
    totalItems: 0,
    totalProducts: 0,
    availableProducts: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
    discontinuedProducts: 0,
    totalUsers: undefined,
    activeUsers: undefined,
    inactiveUsers: undefined,
    totalStatusChanges: undefined,
  }

  const cards = [
    { label: 'Total Items', value: safeStats.totalItems },
    { label: 'Total Products', value: safeStats.totalProducts },
    { label: 'Available', value: safeStats.availableProducts },
    { label: 'Low Stock', value: safeStats.lowStockProducts },
    { label: 'Out of Stock', value: safeStats.outOfStockProducts },
    { label: 'Discontinued', value: safeStats.discontinuedProducts },

    { label: 'Total users', value: safeStats.totalUsers },
    { label: 'Active users', value: safeStats.activeUsers },
    { label: 'Inactive users', value: safeStats.inactiveUsers },
    { label: 'Total status changes', value: safeStats.totalStatusChanges },
  ]

  if (loading) {
    return (
      <div className="page">
        <SkeletonGrid cards={8} type="stat" />
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Dashboard</h1>
          <p className="muted">Welcome back, {user?.fullName || user?.name || user?.email || 'User'}.</p>
          <p className="muted">
            {user?.role ? `Role: ${user.role}.` : 'Role: Product operator.'} Here is today&apos;s product overview.
          </p>
        </div>
      </div>

      {error ? <div className="alert alert--error">{error}</div> : null}

      <div className="stat-grid">
        {cards.map((c) => (
          <StatCard key={c.label} label={c.label} value={c.value} />
        ))}
      </div>

      <section className="panel timeline">
        <h2>Recent activity</h2>
        {!activities.length ? (
          <p className="muted">No recent actions yet.</p>
        ) : (
          <ul className="timeline__list">
            {activities.map((item) => (
              <li key={item.id} className="timeline__item">
                <div>{item.message}</div>
                <small>{new Date(item.at).toLocaleString()}</small>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="muted muted--inline">
        Signals come from <code>GET /api/statistics</code> and local recent actions.
      </div>
    </div>
  )
}
