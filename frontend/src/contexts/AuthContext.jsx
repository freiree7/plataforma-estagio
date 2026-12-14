import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from '../services/api'
import { SessionTransitionOverlay } from '../components/ui/SessionTransitionOverlay'

const AuthContext = createContext(null)

function wait(ms) {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return Promise.resolve()
  }
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [transition, setTransition] = useState({ active: false, label: 'Carregando...' })

  const refreshUser = useCallback(async () => {
    try {
      const data = await api.get('/api/usuarios/me')
      setUser(data)
      return data
    } catch {
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/api/usuarios/logout')
    } finally {
      setUser(null)
    }
  }, [])

  /** Cobre a troca de rota com a camada de transição suave (login/logout). */
  const runWithTransition = useCallback(async (label, task) => {
    setTransition({ active: true, label })
    try {
      await wait(380)
      await task()
      await wait(240)
    } finally {
      setTransition((prev) => ({ ...prev, active: false }))
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout, runWithTransition }}>
      {children}
      <SessionTransitionOverlay active={transition.active} label={transition.label} />
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider')
  }
  return ctx
}
