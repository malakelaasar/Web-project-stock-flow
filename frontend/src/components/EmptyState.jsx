import { Link } from 'react-router-dom'

export default function EmptyState() {
  return (
    <div className="empty-state">
      <h3>No products found</h3>
      <p>Try adding a new product or changing your filters.</p>
      <Link to="/products/new" className="btn btn--primary">
        Add Product
      </Link>
    </div>
  )
}
