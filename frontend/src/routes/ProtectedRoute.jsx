import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { PageSkeleton } from '../components/ui/PageSkeleton'

export function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <PageSkeleton />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (role && user.tipo !== role) {
    const fallback = user.tipo === 'empresa' ? '/home/empresa' : '/home/aluno'
    return <Navigate to={fallback} replace />
  }

  return children
}
