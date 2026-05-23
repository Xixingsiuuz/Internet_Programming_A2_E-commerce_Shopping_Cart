import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login } from '../data/auth.js'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const redirectTo = location.state?.from?.pathname ?? '/dashboard'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    const formData = new FormData(event.currentTarget)

    try {
      await login({
        email: formData.get('email'),
        password: formData.get('password'),
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <p className="eyebrow">JWT authentication</p>
        <h1>Sign in</h1>
        <p className="muted">
          Sign in with a registered account. The backend verifies the hashed password
          and returns a JWT.
        </p>

        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" name="email" defaultValue="admin@example.com" required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              defaultValue="password123"
              minLength="8"
              required
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="auth-link">
          New user? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  )
}

export default LoginPage
