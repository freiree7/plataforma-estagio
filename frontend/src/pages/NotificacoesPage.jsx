import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowRight, BellOff, CheckCircle2 } from 'lucide-react'
import { useNotifications } from '../contexts/NotificationsContext'
import { formatRelativeTime } from '../lib/format'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { getNotificationMeta } from '../components/notificacoes/NotificationMeta'

const FILTER_TABS = [
  { value: 'todas', label: 'Todas' },
  { value: 'nao_lidas', label: 'Não lidas' },
]

function NotificacoesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando notificações" className="mt-8">
      <div className="flex gap-2">
        <div className="h-10 w-24 animate-pulse rounded-full bg-canvas-subtle" />
        <div className="h-10 w-28 animate-pulse rounded-full bg-canvas-subtle" />
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl bg-surface shadow-card">
        <div className="divide-y divide-ink/[0.06]">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-start gap-4 px-5 py-4 sm:px-6">
              <div className="mt-2 h-2 w-2 shrink-0 animate-pulse rounded-full bg-canvas-subtle" />
              <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl bg-canvas-subtle" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-4/5 animate-pulse rounded bg-canvas-subtle" />
                <div className="h-3.5 w-36 animate-pulse rounded bg-canvas-subtle" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function NotificacoesPage() {
  const {
    notificacoes,
    naoLidas,
    loading,
    erro,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotifications()

  const [filtro, setFiltro] = useState('todas')

  const filtradas = useMemo(() => {
    if (filtro === 'nao_lidas') {
      return notificacoes.filter((item) => !item.lida)
    }
    return notificacoes
  }, [notificacoes, filtro])

  const counts = {
    todas: notificacoes.length,
    nao_lidas: naoLidas,
  }

  return (
    <div className="page-enter mx-auto max-w-[820px]">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink sm:text-[32px]">
            Notificações
          </h1>
          <p className="mt-2 text-sm leading-[1.5] text-ink-muted sm:text-[15px]">
            Acompanhe atualizações das suas candidaturas e oportunidades.
          </p>
        </div>

        {!loading && !erro && notificacoes.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={markAllAsRead}
            disabled={naoLidas === 0}
            className="self-start sm:self-auto"
          >
            Marcar todas como lidas
          </Button>
        )}
      </header>

      {loading && notificacoes.length === 0 ? (
        <NotificacoesSkeleton />
      ) : erro && notificacoes.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={AlertCircle}
            title="Não foi possível carregar suas notificações"
            description={erro}
            actionLabel="Tentar novamente"
            onAction={() => refreshNotifications()}
          />
        </div>
      ) : notificacoes.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={BellOff}
            title="Nenhuma notificação por enquanto"
            description="Quando houver novidades nas suas candidaturas ou vagas, elas aparecerão aqui."
          />
        </div>
      ) : (
        <div className="mt-8">
          <div
            role="tablist"
            aria-label="Filtrar notificações"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = filtro === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFiltro(tab.value)}
                  className={[
                    'inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium leading-[1.35]',
                    'transition-[background-color,border-color,color,box-shadow,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                    'active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
                    isActive
                      ? 'bg-ink text-white shadow-[0_3px_10px_-2px_rgb(28_25_23/0.24)]'
                      : 'border border-ink/12 bg-surface text-ink-muted hover:border-ink/40 hover:text-ink hover:shadow-[0_4px_12px_-4px_rgb(28_25_23/0.16)]',
                  ].join(' ')}
                >
                  <span>{tab.label}</span>
                  <span
                    className={[
                      'tabular-nums text-xs',
                      isActive ? 'text-white/75' : 'text-ink-subtle',
                    ].join(' ')}
                  >
                    {counts[tab.value]}
                  </span>
                </button>
              )
            })}
          </div>

          {filtradas.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={CheckCircle2}
                title="Você está em dia"
                description="Nenhuma notificação não lida no momento."
                actionLabel="Ver todas"
                onAction={() => setFiltro('todas')}
              />
            </div>
          ) : (
            <div className="page-enter mt-6 overflow-hidden rounded-2xl bg-surface shadow-card">
              <ul className="divide-y divide-ink/[0.06]">
                {filtradas.map((item) => {
                  const meta = getNotificationMeta(item.tipo)
                  const Icon = meta.icon
                  const rel = formatRelativeTime(item.criado_em)

                  return (
                    <li
                      key={item.id}
                      className={[
                        'flex items-start gap-3.5 px-5 py-4 transition-colors duration-250 sm:gap-4 sm:px-6 sm:py-5',
                        !item.lida ? 'bg-canvas/75' : 'bg-surface',
                      ].join(' ')}
                    >
                      <span
                        aria-hidden="true"
                        className={[
                          'mt-2.5 h-2 w-2 shrink-0 rounded-full transition-colors duration-300',
                          !item.lida ? 'bg-ink' : 'bg-transparent',
                        ].join(' ')}
                      />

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
                        <p
                          className={[
                            'text-sm leading-[1.55]',
                            !item.lida ? 'font-medium text-ink' : 'font-normal text-ink-muted',
                          ].join(' ')}
                        >
                          {item.mensagem}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-[1.4]">
                          {rel && (
                            <span className="tabular-nums text-ink-subtle">{rel}</span>
                          )}

                          {item.link && (
                            <>
                              {rel && <span aria-hidden="true" className="text-ink-subtle">·</span>}
                              <Link
                                to={item.link}
                                onClick={() => {
                                  if (!item.lida) markAsRead(item.id)
                                }}
                                className="group inline-flex items-center gap-1 font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                              >
                                <span className="relative">
                                  {meta.actionLabel}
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
                              </Link>
                            </>
                          )}

                          {!item.lida && (
                            <>
                              {(rel || item.link) && (
                                <span aria-hidden="true" className="text-ink-subtle">·</span>
                              )}
                              <button
                                type="button"
                                onClick={() => markAsRead(item.id)}
                                className="cursor-pointer font-medium text-ink-muted transition-colors duration-250 hover:text-ink focus-visible:outline-2 focus-visible:outline-ink"
                              >
                                Marcar como lida
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
