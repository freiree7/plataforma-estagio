import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../services/api'

function getStorageKey(userId) {
  return `vertex:vagas-salvas:${userId || 'anon'}`
}

function loadSavedIds(userId) {
  try {
    const raw = localStorage.getItem(getStorageKey(userId))
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.map(Number).filter((id) => Number.isInteger(id) && id > 0))
  } catch {
    return new Set()
  }
}

/** Atualiza o cache local de vagas salvas para evitar flash visual entre navegações. */
export function writeSavedCache(userId, ids) {
  try {
    const normalized = [...new Set(ids.map(Number).filter((id) => Number.isInteger(id) && id > 0))]
    localStorage.setItem(getStorageKey(userId), JSON.stringify(normalized))
  } catch {
    // Armazenamento indisponível não impede o estado local da sessão.
  }
}

/** Gerencia vagas salvas sincronizadas com a API e cache local otimista por usuário. */
export function useSavedVagas(userId) {
  const [savedIds, setSavedIds] = useState(() => loadSavedIds(userId))
  const savedIdsRef = useRef(savedIds)

  useEffect(() => {
    savedIdsRef.current = savedIds
  }, [savedIds])

  useEffect(() => {
    const cached = loadSavedIds(userId)
    savedIdsRef.current = cached
    setSavedIds(cached)

    if (!userId) return undefined

    let cancelled = false
    api
      .get('/api/vagas-salvas')
      .then((data) => {
        if (cancelled || !Array.isArray(data)) return
        const ids = data.map((item) => Number(item.id)).filter((id) => Number.isInteger(id) && id > 0)
        const next = new Set(ids)
        savedIdsRef.current = next
        setSavedIds(next)
        writeSavedCache(userId, ids)
      })
      .catch(() => {
        // Mantém o cache local caso a sincronização falhe.
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  const isSaved = useCallback((vagaId) => savedIds.has(Number(vagaId)), [savedIds])

  const toggleSave = useCallback(
    async (vagaId) => {
      const id = Number(vagaId)
      if (!Number.isInteger(id) || id <= 0) return

      const wasSaved = savedIdsRef.current.has(id)
      const next = new Set(savedIdsRef.current)
      if (wasSaved) {
        next.delete(id)
      } else {
        next.add(id)
      }

      savedIdsRef.current = next
      setSavedIds(next)
      writeSavedCache(userId, [...next])

      if (!userId) return

      try {
        if (wasSaved) {
          await api.delete(`/api/vagas-salvas/${id}`)
        } else {
          await api.post(`/api/vagas-salvas/${id}`)
        }
      } catch {
        const reverted = new Set(savedIdsRef.current)
        if (wasSaved) {
          reverted.add(id)
        } else {
          reverted.delete(id)
        }
        savedIdsRef.current = reverted
        setSavedIds(reverted)
        writeSavedCache(userId, [...reverted])
      }
    },
    [userId],
  )

  return { savedIds, isSaved, toggleSave }
}
