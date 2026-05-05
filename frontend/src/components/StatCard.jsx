export default function StatCard({ label, value }) {
  return (
    <article className="stat-card">
      <h3>{label}</h3>
      <p className="stat-card__value">{value === undefined || value === null ? '—' : String(value)}</p>
    </article>
  )
}
