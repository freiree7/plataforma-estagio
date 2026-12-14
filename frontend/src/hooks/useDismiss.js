import { useEffect } from 'react'

/** Fecha um popover ao clicar fora ou pressionar Escape. */
export function useDismiss(ref, open, onClose) {
  useEffect(() => {
    if (!open) return undefined

    function handlePointer(event) {
      if (ref.current && !ref.current.contains(event.target)) onClose()
    }
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [ref, open, onClose])
}
