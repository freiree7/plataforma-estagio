import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { api } from '../services/api'

const NotificationsContext = createContext(null)

const TOAST_TTL_MS = 6500
const MAX_TOASTS = 3

export function NotificationsProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null

  const [notificacoes, setNotificacoes] = useState([])
  const [naoLidas, setNaoLidas] = useState(0)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [toasts, setToasts] = useState([])

  const notificacoesRef = useRef(notificacoes)
  const naoLidasRef = useRef(naoLidas)
  const toastTimersRef = useRef(new Map())
  const hadStreamErrorRef = useRef(false)

  useEffect(() => {
    notificacoesRef.current = notificacoes
  }, [notificacoes])

  useEffect(() => {
    naoLidasRef.current = naoLidas
  }, [naoLidas])

  const clearAllToastTimers = useCallback(() => {
    for (const timer of toastTimersRef.current.values()) {
      clearTimeout(timer)
    }
    toastTimersRef.current.clear()
  }, [])

  const dismissToast = useCallback((id) => {
    const timer = toastTimersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      toastTimersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const pushToast = useCallback(
    (notificacao) => {
      if (!notificacao?.id) return

      setToasts((prev) => {
        if (prev.some((item) => item.id === notificacao.id)) return prev
        const next = [notificacao, ...prev]
        if (next.length > MAX_TOASTS) {
          const evicted = next.slice(MAX_TOASTS)
          for (const item of evicted) {
            const timer = toastTimersRef.current.get(item.id)
            if (timer) {
              clearTimeout(timer)
              toastTimersRef.current.delete(item.id)
            }
          }
          return next.slice(0, MAX_TOASTS)
        }
        return next
      })

      const existingTimer = toastTimersRef.current.get(notificacao.id)
      if (existingTimer) clearTimeout(existingTimer)

      const timer = setTimeout(() => {
        dismissToast(notificacao.id)
      }, TOAST_TTL_MS)
      toastTimersRef.current.set(notificacao.id, timer)
    },
    [dismissToast],
  )

  const refreshNotifications = useCallback(
    async ({ silent = false } = {}) => {
      if (!userId) return
      if (!silent) {
        setLoading(true)
        setErro('')
      }
      try {
        const data = await api.get('/api/notificacoes')
        const lista = Array.isArray(data?.notificacoes) ? data.notificacoes : []
        const totalNaoLidas = Number(data?.nao_lidas ?? lista.filter((item) => !item.lida).length)
        setNotificacoes(lista)
        setNaoLidas(totalNaoLidas)
      } catch (err) {
        if (!silent) {
          setErro(err.message || 'Não foi possível carregar suas notificações.')
        }
      } finally {
        if (!silent) {
          setLoading(false)
        }
      }
    },
    [userId],
  )

  useEffect(() => {
    if (!userId) {
      clearAllToastTimers()
      setNotificacoes([])
      setNaoLidas(0)
      setToasts([])
      setErro('')
      setLoading(false)
      hadStreamErrorRef.current = false
      return undefined
    }

    refreshNotifications()

    if (typeof EventSource !== 'function') return undefined

    const source = new EventSource('/api/eventos', { withCredentials: true })

    source.onopen = () => {
      if (hadStreamErrorRef.current) {
        hadStreamErrorRef.current = false
        refreshNotifications({ silent: true })
      }
    }

    source.onerror = () => {
      hadStreamErrorRef.current = true
    }

    const handleNovaNotificacao = (event) => {
      try {
        const payload = JSON.parse(event.data)
        const incoming = payload?.notificacao
        if (!incoming?.id) return

        const jaExiste = notificacoesRef.current.some((item) => item.id === incoming.id)
        if (!jaExiste) {
          setNotificacoes((prev) => [incoming, ...prev].slice(0, 50))
          if (!incoming.lida) {
            setNaoLidas((prev) => prev + 1)
          }
          pushToast(incoming)
        }
      } catch {
        // Evento malformado é ignorado sem interromper o canal.
      }
    }

    source.addEventListener('notificacao:nova', handleNovaNotificacao)

    return () => {
      source.removeEventListener('notificacao:nova', handleNovaNotificacao)
      source.close()
      clearAllToastTimers()
    }
  }, [userId, refreshNotifications, pushToast, clearAllToastTimers])

  const markAsRead = useCallback(
    async (id) => {
      const targetId = Number(id)
      const target = notificacoesRef.current.find((item) => Number(item.id) === targetId)
      if (!target || target.lida) return

      setNotificacoes((prev) =>
        prev.map((item) => (Number(item.id) === targetId ? { ...item, lida: true } : item)),
      )
      setNaoLidas((prev) => Math.max(0, prev - 1))

      try {
        const res = await api.patch(`/api/notificacoes/${targetId}/lida`)
        if (typeof res?.nao_lidas === 'number') {
          setNaoLidas(res.nao_lidas)
        }
      } catch {
        setNotificacoes((prev) =>
          prev.map((item) => (Number(item.id) === targetId ? { ...item, lida: false } : item)),
        )
        setNaoLidas((prev) => prev + 1)
      }
    },
    [],
  )

  const markAllAsRead = useCallback(async () => {
    const unreadIds = new Set(
      notificacoesRef.current.filter((item) => !item.lida).map((item) => Number(item.id)),
    )
    const previousCount = naoLidasRef.current
    if (unreadIds.size === 0 && previousCount === 0) return

    setNotificacoes((prev) => prev.map((item) => ({ ...item, lida: true })))
    setNaoLidas(0)

    try {
      await api.patch('/api/notificacoes/lidas')
    } catch {
      setNotificacoes((prev) =>
        prev.map((item) =>
          unreadIds.has(Number(item.id)) ? { ...item, lida: false } : item,
        ),
      )
      setNaoLidas(previousCount)
    }
  }, [])

  return (
    <NotificationsContext.Provider
      value={{
        notificacoes,
        naoLidas,
        loading,
        erro,
        toasts,
        refreshNotifications,
        markAsRead,
        markAllAsRead,
        dismissToast,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext)
  if (!ctx) {
    throw new Error('useNotifications deve ser usado dentro de NotificationsProvider')
  }
  return ctx
}
