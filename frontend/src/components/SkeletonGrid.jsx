export default function SkeletonGrid({ cards = 6, type = 'product' }) {
  return (
    <div className={type === 'stat' ? 'stat-grid' : 'product-grid'} aria-hidden>
      {Array.from({ length: cards }).map((_, i) => (
        <article key={i} className={`skeleton-card ${type === 'stat' ? 'skeleton-card--stat' : ''}`}>
          <div className="skeleton-line skeleton-line--lg" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-line--sm" />
        </article>
      ))}
    </div>
  )
}
