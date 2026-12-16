import { useNavigate } from 'react-router-dom'
import { ArrowRight, X } from 'lucide-react'
import { useNotifications } from '../../contexts/NotificationsContext'
import { getNotificationMeta } from './NotificationMeta'

/** Pilha de avisos em tempo real fixada no canto inferior direito. */
export function NotificationToastStack() {
  const { toasts, dismissToast, markAsRead } = useNotifications()
  const navigate = useNavigate()

  if (toasts.length === 0) return null

  function handleOpen(toast) {
    markAsRead(toast.id)
    dismissToast(toast.id)
    navigate(toast.link || '/notificacoes')
  }

  return (
    <div
      aria-live="polite"
      aria-label="Novas notificações"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-3"
    >
      {toasts.map((toast) => {
        const meta = getNotificationMeta(toast.tipo)
        const Icon = meta.icon

        return (
          <div
            key={toast.id}
            role="status"
            className="toast-in pointer-events-auto rounded-2xl border border-ink/10 bg-surface p-4 shadow-card-elevated"
          >
            <div className="flex items-start gap-3">
              <div
                className={[
                  'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                  meta.iconBg,
                  meta.iconColor,
                ].join(' ')}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold leading-[1.35] text-ink">
                    Você tem uma nova notificação
                  </p>
                  <button
                    type="button"
                    onClick={() => dismissToast(toast.id)}
                    aria-label="Fechar aviso"
                    className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-[color,scale] duration-250 hover:scale-110 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-1 line-clamp-2 text-xs leading-[1.5] text-ink-muted">
                  {toast.mensagem}
                </p>

                <button
                  type="button"
                  onClick={() => handleOpen(toast)}
                  className="group mt-2.5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <span className="relative">
                    Ver agora
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                    />
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 transition-[translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 motion-reduce:transition-none"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
