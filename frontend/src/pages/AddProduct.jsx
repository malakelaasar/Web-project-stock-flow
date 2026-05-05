import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, getErrorMessage, getStoredUser } from '../services/api'
import { useAppContext } from '../utils/appContext'
import { addActivity } from '../utils/activity'

export default function AddProduct() {
  const navigate = useNavigate()
  const { toast } = useAppContext()
  const user = getStoredUser()
  const role = String(user?.role || '').toLowerCase()
  const canCreate = role === 'projectmanager'
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const body = {
        name: name.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim() || undefined,
        price: Number(price),
        quantity: Number(quantity),
      }
      if (!canCreate) {
        setError('Only ProjectManager can create products.')
        toast('Only ProjectManager can create products.', 'error')
        return
      }
      if (!body.name) {
        setError('Name is required.')
        toast('Name is required.', 'error')
        return
      }
      if (!Number.isFinite(body.price) || body.price < 0) {
        setError('Price must be a valid non-negative number.')
        toast('Price must be a valid non-negative number.', 'error')
        return
      }
      if (!Number.isFinite(body.quantity) || body.quantity < 0) {
        setError('Quantity must be a valid non-negative number.')
        toast('Quantity must be a valid non-negative number.', 'error')
        return
      }
      await api.post('/products', body)
      addActivity(`Product created: ${body.name}`)
      toast('Product created successfully.', 'success')
      window.setTimeout(() => navigate('/products', { replace: false }), 600)
    } catch (err) {
      const message = getErrorMessage(err)
      setError(message)
      toast(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page page--narrow">
      <div className="page__header">
        <div>
          <p className="eyebrow">Create</p>
          <h1>Add product</h1>
          <p className="muted">POST /api/products with a controlled form (useState).</p>
        </div>
      </div>
      <form className="panel form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label className="field">
          <span>Image URL</span>
          <input
            type="url"
            placeholder="https://example.com/product-image.jpg"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </label>
        <div className="form__row">
          <label className="field">
            <span>Price</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Quantity</span>
            <input
              type="number"
              min="0"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </label>
        </div>
        {error ? <div className="alert alert--error">{error}</div> : null}
        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Saving…' : canCreate ? 'Save product' : 'Read-only role'}
          </button>
        </div>
      </form>
    </div>
  )
}
