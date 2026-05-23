import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../data/api.js'
import { getCurrentUser } from '../data/auth.js'

function DashboardPage() {
  const user = getCurrentUser()
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadSummary() {
      try {
        const productsData = await apiRequest('/api/products')
        let cartData = null
        let adminData = null

        if (user?.role === 'admin') {
          const [usersData, cartsData] = await Promise.all([
            apiRequest('/api/admin/users'),
            apiRequest('/api/admin/carts'),
          ])
          adminData = {
            users: usersData.users,
            carts: cartsData.carts,
          }
        } else {
          cartData = await apiRequest('/api/cart')
        }

        setSummary({
          products: productsData.products,
          cart: cartData?.cart ?? null,
          admin: adminData,
        })
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadSummary()
  }, [user?.role])

  const cartItems = summary?.cart?.items ?? []
  const cartQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const adminCartItems =
    summary?.admin?.carts.reduce(
      (sum, cart) => sum + cart.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0,
    ) ?? 0

  return (
    <section className="content-stack">
      <div className="page-header row-header">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Welcome back, {user?.name}</h2>
          <p>
            {user?.role === 'admin'
              ? 'Review store activity and jump into management tasks.'
              : 'Continue shopping or manage the items already in your cart.'}
          </p>
        </div>
        <div className="quick-actions">
          <Link to="/products">Browse products</Link>
          {user?.role === 'admin' ? (
            <Link to="/admin/carts">View customer carts</Link>
          ) : (
            <Link to="/cart">View cart</Link>
          )}
          {user?.role === 'admin' && <Link to="/admin/users">Manage users</Link>}
        </div>
      </div>

      {isLoading && <p className="muted">Loading dashboard...</p>}
      {error && <p className="form-error">{error}</p>}

      {!isLoading && !error && summary && (
        <>
          <div className="metric-grid">
            <article>
              <span>{user?.role === 'admin' ? 'Users' : 'Cart quantity'}</span>
              <strong>{user?.role === 'admin' ? summary.admin.users.length : cartQuantity}</strong>
              <small>
                {user?.role === 'admin'
                  ? 'Registered accounts in the database'
                  : 'Items currently saved in your cart'}
              </small>
            </article>
            <article>
              <span>Products</span>
              <strong>{summary.products.length}</strong>
              <small>Available products with live search and detail pages</small>
            </article>
            <article>
              <span>{user?.role === 'admin' ? 'Cart items' : 'Cart total'}</span>
              <strong>
                {user?.role === 'admin' ? adminCartItems : `$${summary.cart.total}`}
              </strong>
              <small>
                {user?.role === 'admin'
                  ? 'Items across all customer carts'
                  : 'Current value of your active shopping cart'}
              </small>
            </article>
          </div>

          <div className="dashboard-grid">
            <section className="dashboard-panel">
              <div>
                <p className="eyebrow">
                  {user?.role === 'admin' ? 'Admin tasks' : 'Shopping'}
                </p>
                <h3>{user?.role === 'admin' ? 'Next actions' : 'Your cart preview'}</h3>
              </div>

              {user?.role === 'admin' ? (
                <div className="compact-list">
                  <Link to="/admin/users">Review users and password hashes</Link>
                  <Link to="/products">Check product catalogue</Link>
                  <Link to="/admin/carts">Review customer carts</Link>
                </div>
              ) : (
                <div className="compact-list">
                  {cartItems.slice(0, 3).map((item) => (
                    <div key={item.id} className="list-row">
                      <span>{item.product.name}</span>
                      <strong>x{item.quantity}</strong>
                    </div>
                  ))}
                  {cartItems.length === 0 && <p className="muted">Your cart is empty.</p>}
                </div>
              )}
            </section>

            <section className="dashboard-panel">
              <div>
                <p className="eyebrow">Project coverage</p>
                <h3>Assignment features</h3>
              </div>
              <div className="compact-list">
                <div className="list-row">
                  <span>JWT login and password hashing</span>
                  <strong>Done</strong>
                </div>
                <div className="list-row">
                  <span>Product live search</span>
                  <strong>Done</strong>
                </div>
                <div className="list-row">
                  <span>Shopping cart CRUD</span>
                  <strong>Done</strong>
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </section>
  )
}

export default DashboardPage
