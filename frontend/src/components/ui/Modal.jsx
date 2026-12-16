import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** Diálogo modal acessível: Escape fecha, foco preso, rolagem da página travada, entrada e saída animadas. */
export function Modal({
  open,
  onClose,
  title,
  description,
  hideHeader = false,
  dismissible = true,
  panelClassName = '',
  children,
}) {
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)
  const panelRef = useRef(null)
  const returnFocusRef = useRef(null)

  useEffect(() => {
    if (open) {
      returnFocusRef.current = document.activeElement
      setMounted(true)
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setVisible(true))
      })
      return () => cancelAnimationFrame(frame)
    }

    setVisible(false)
    const timer = setTimeout(() => {
      setMounted(false)
      returnFocusRef.current?.focus?.()
    }, 240)
    return () => clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!mounted) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mounted])

  useEffect(() => {
    if (!visible) return
    const first = panelRef.current?.querySelector(FOCUSABLE)
    first?.focus()
  }, [visible])

  useEffect(() => {
    if (!open) return undefined

    function handleKey(event) {
      if (event.key === 'Escape') {
        if (dismissible) onClose()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return

      const items = [...panelRef.current.querySelectorAll(FOCUSABLE)]
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose, dismissible])

  if (!mounted) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={dismissible ? onClose : undefined}
        className={[
          'absolute inset-0 bg-ink/45 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          visible ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={[
          'relative max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-2xl bg-surface p-6 shadow-card-elevated sm:p-8',
          'transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          visible ? 'scale-100 opacity-100' : 'scale-[0.97] opacity-0',
          panelClassName,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {dismissible && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-[color,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-ink"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
        {!hideHeader && (
          <header className={dismissible ? 'pr-8' : ''}>
            <h2 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-ink">
              {title}
            </h2>
            {description && (
              <p className="mt-1.5 text-sm leading-[1.5] text-ink-muted">{description}</p>
            )}
          </header>
        )}
        <div className={hideHeader ? '' : 'mt-6'}>{children}</div>
      </div>
    </div>,
    document.body,
  )
}
