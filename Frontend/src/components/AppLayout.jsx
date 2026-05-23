import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { getCurrentUser, logout } from '../data/auth.js'

function AppLayout() {
  const navigate = useNavigate()
  const user = getCurrentUser()
  const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/products', label: 'Products' },
    ...(user.role === 'customer' ? [{ to: '/cart', label: 'Cart' }] : []),
    ...(user.role === 'admin'
      ? [
          { to: '/admin/users', label: 'Users' },
          { to: '/admin/carts', label: 'All carts' },
        ]
      : []),
  ]

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Assignment 2</p>
          <h1>E-commerce Shopping Cart </h1>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="account-panel">
          <span>{user.name}</span>
          <small>{user.role}</small>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="page">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
