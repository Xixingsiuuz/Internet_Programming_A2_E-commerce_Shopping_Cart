import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest } from '../data/api.js'
import { getCurrentUser } from '../data/auth.js'

function ProductDetailPage() {
  const { productId } = useParams()
  const [product, setProduct] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isAdding, setIsAdding] = useState(false)
  const user = getCurrentUser()

  useEffect(() => {
    async function loadProduct() {
      try {
        const data = await apiRequest(`/api/products/${productId}`)
        setProduct(data.product)
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadProduct()
  }, [productId])

  async function handleAddToCart() {
    setMessage('')
    setError('')
    setIsAdding(true)

    try {
      await apiRequest('/api/cart/items', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      })
      setMessage('Added to cart.')
    } catch (err) {
      setError(err.message)
    } finally {
      setIsAdding(false)
    }
  }

  if (isLoading) {
    return <p className="muted">Loading product...</p>
  }

  if (!product) {
    return (
      <section className="content-stack">
        <div className="page-header">
          <p className="eyebrow">Missing product</p>
          <h2>Product not found</h2>
          {error && <p className="form-error">{error}</p>}
          <Link to="/products">Back to products</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="content-stack">
      <div className="product-detail-hero">
        <img src={product.imageUrl || '/vite.svg'} alt={product.name} />
        <div className="page-header">
          <p className="eyebrow">{product.category}</p>
          <h2>{product.name}</h2>
          <p>{product.description}</p>
        </div>
      </div>

      <div className="detail-grid">
        <article>
          <span>Price</span>
          <strong>${product.price}</strong>
        </article>
        <article>
          <span>Stock</span>
          <strong>{product.stock}</strong>
        </article>
      </div>

      <div className="action-row">
        {user?.role === 'admin' && (
          <Link className="button-link" to="/products">
            Edit in products
          </Link>
        )}
        {user?.role === 'customer' && (
          <button
            type="button"
            className="secondary-button"
            onClick={handleAddToCart}
            disabled={isAdding || product.stock < 1}
          >
            {isAdding ? 'Adding...' : 'Add to cart'}
          </button>
        )}
        <Link to="/products">Back</Link>
      </div>
      {message && <p className="form-success">{message}</p>}
      {error && <p className="form-error">{error}</p>}
    </section>
  )
}

export default ProductDetailPage
