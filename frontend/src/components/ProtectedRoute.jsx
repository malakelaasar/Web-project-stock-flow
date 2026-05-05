import { Navigate, useLocation } from 'react-router-dom'
import { getToken } from '../services/api'

export default function ProtectedRoute({ children }) {
  const location = useLocation()
  const hasToken = Boolean(getToken())
  if (!hasToken) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return children
}
