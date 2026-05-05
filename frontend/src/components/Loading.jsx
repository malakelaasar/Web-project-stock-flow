export default function Loading({ message = 'Loading…' }) {
  return (
    <div className="loading-wrap" role="status" aria-live="polite">
      <div className="spinner" aria-hidden />
      <p className="loading-text">{message}</p>
    </div>
  )
}
