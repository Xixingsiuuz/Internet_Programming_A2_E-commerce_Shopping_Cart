import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="auth-page">
      <section className="auth-panel">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p className="muted">The requested route does not exist.</p>
        <Link to="/dashboard">Go to dashboard</Link>
      </section>
    </main>
  )
}

export default NotFoundPage
