import { Navigate, useLocation } from 'react-router-dom'
import { getCurrentUser } from '../data/auth.js'

function ProtectedRoute({ children, requiredRole }) {
  const location = useLocation()
  const user = getCurrentUser()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export default ProtectedRoute
