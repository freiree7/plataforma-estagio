import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { VertexLogo } from './VertexLogo'

/** Camada de transição suave entre autenticação e área logada (login/logout). */
export function SessionTransitionOverlay({ active, label = 'Carregando...' }) {
  const [mounted, setMounted] = useState(active)
  const [visible, setVisible] = useState(false)
  const [displayLabel, setDisplayLabel] = useState(label)

  useEffect(() => {
    if (active) {
      setDisplayLabel(label)
      setMounted(true)
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setVisible(true))
      })
      return () => cancelAnimationFrame(frame)
    }

    setVisible(false)
    const timer = setTimeout(() => setMounted(false), 450)
    return () => clearTimeout(timer)
  }, [active, label])

  if (!mounted) return null

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={displayLabel}
      className={[
        'fixed inset-0 z-[100] flex flex-col items-center justify-center bg-canvas/96 backdrop-blur-[2px]',
        'transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        visible ? 'opacity-100' : 'pointer-events-none opacity-0',
      ].join(' ')}
    >
      <div
        className={[
          'flex flex-col items-center gap-5',
          'transition-[opacity,scale,translate] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-[0.97] opacity-0',
        ].join(' ')}
      >
        <VertexLogo theme="light" size="lg" />
        <div className="flex items-center gap-2.5 text-sm font-medium leading-[1.4] text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin text-ink" strokeWidth={1.75} aria-hidden="true" />
          <span>{displayLabel}</span>
        </div>
      </div>
    </div>
  )
}
