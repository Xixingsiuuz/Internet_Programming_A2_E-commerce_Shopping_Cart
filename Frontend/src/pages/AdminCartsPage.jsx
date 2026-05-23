import { useEffect, useState } from 'react'
import { apiRequest } from '../data/api.js'

function AdminCartsPage() {
  const [carts, setCarts] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadCarts() {
      try {
        const data = await apiRequest('/api/admin/carts')
        setCarts(data.carts)
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadCarts()
  }, [])

  const totalItems = carts.reduce(
    (sum, cart) => sum + cart.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  )
  const totalValue = carts.reduce((sum, cart) => sum + cart.total, 0)

  return (
    <section className="content-stack">
      <div className="page-header">
        <p className="eyebrow">Admin route</p>
        <h2>All shopping carts</h2>
        <p>Admin can view every active user cart and the products inside each cart.</p>
      </div>

      {isLoading && <p className="muted">Loading carts...</p>}
      {error && <p className="form-error">{error}</p>}

      {!isLoading && !error && (
        <>
          <div className="metric-grid">
            <article>
              <span>Carts</span>
              <strong>{carts.length}</strong>
              <small>Active carts in the database</small>
            </article>
            <article>
              <span>Items</span>
              <strong>{totalItems}</strong>
              <small>Total quantity across all carts</small>
            </article>
            <article>
              <span>Value</span>
              <strong>${totalValue}</strong>
              <small>Total value across all carts</small>
            </article>
          </div>

          <div className="cart-card-list">
            {carts.map((cart) => (
              <article key={cart.id} className="dashboard-panel">
                <div className="row-header">
                  <div>
                    <p className="eyebrow">Cart #{cart.id}</p>
                    <h3>{cart.user.name}</h3>
                    <p className="muted">{cart.user.email}</p>
                  </div>
                  <strong className="total">${cart.total}</strong>
                </div>

                <div className="table-card subtle-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cart.items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.product.name}</td>
                          <td>{item.quantity}</td>
                          <td>${item.subtotal}</td>
                        </tr>
                      ))}
                      {cart.items.length === 0 && (
                        <tr>
                          <td colSpan="3">This cart is empty.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default AdminCartsPage
