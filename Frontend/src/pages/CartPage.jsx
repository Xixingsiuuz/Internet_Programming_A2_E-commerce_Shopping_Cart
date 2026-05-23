import { useEffect, useState } from 'react'
import { apiRequest } from '../data/api.js'

function CartPage() {
  const [cart, setCart] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [updatingItemId, setUpdatingItemId] = useState(null)

  useEffect(() => {
    async function loadCart() {
      try {
        const data = await apiRequest('/api/cart')
        setCart(data.cart)
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadCart()
  }, [])

  const rows = cart?.items ?? []
  const total = cart?.total ?? 0

  async function updateQuantity(itemId, quantity) {
    if (quantity < 1) {
      return
    }

    setError('')
    setUpdatingItemId(itemId)

    try {
      const data = await apiRequest(`/api/cart/items/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
      })
      setCart(data.cart)
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingItemId(null)
    }
  }

  async function removeItem(itemId) {
    setError('')
    setUpdatingItemId(itemId)

    try {
      await apiRequest(`/api/cart/items/${itemId}`, {
        method: 'DELETE',
      })
      const data = await apiRequest('/api/cart')
      setCart(data.cart)
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingItemId(null)
    }
  }

  return (
    <section className="content-stack">
      <div className="page-header row-header">
        <div>
          <p className="eyebrow">Shopping cart entity</p>
          <h2>Cart</h2>
          <p>Your cart is loaded from the backend database.</p>
        </div>
        <strong className="total">${total}</strong>
      </div>

      {isLoading && <p className="muted">Loading cart...</p>}
      {error && <p className="form-error">{error}</p>}

      {!isLoading && !error && (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Subtotal</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isUpdating = updatingItemId === row.id

                return (
                  <tr key={row.id}>
                    <td>{row.product.name}</td>
                    <td>
                      <div className="quantity-control">
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => updateQuantity(row.id, row.quantity - 1)}
                          disabled={isUpdating || row.quantity <= 1}
                          aria-label={`Decrease ${row.product.name} quantity`}
                        >
                          -
                        </button>
                        <span>{row.quantity}</span>
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => updateQuantity(row.id, row.quantity + 1)}
                          disabled={isUpdating}
                          aria-label={`Increase ${row.product.name} quantity`}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>${row.subtotal}</td>
                    <td>
                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => removeItem(row.id)}
                        disabled={isUpdating}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan="4">Your cart is empty.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default CartPage
