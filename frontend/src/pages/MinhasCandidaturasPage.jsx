import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  MapPin,
  MessageSquareText,
  SearchX,
  Send,
  X,
} from 'lucide-react'
import { api } from '../services/api'
import { formatDate, TIPO_LABEL } from '../lib/format'
import { Button, buttonClasses } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'

const FILTER_TABS = [
  { value: 'todas', label: 'Todas' },
  { value: 'pendente', label: 'Em análise' },
  { value: 'aprovado', label: 'Aprovadas' },
  { value: 'rejeitado', label: 'Rejeitadas' },
]

const EMPTY_FILTER_TITLES = {
  pendente: 'Nenhuma candidatura em análise',
  aprovado: 'Nenhuma candidatura aprovada',
  rejeitado: 'Nenhuma candidatura rejeitada',
}

function CandidaturasSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando suas candidaturas" className="mt-8">
      <div className="flex flex-wrap gap-2">
        <div className="h-10 w-24 animate-pulse rounded-full bg-canvas-subtle" />
        <div className="h-10 w-32 animate-pulse rounded-full bg-canvas-subtle" />
        <div className="h-10 w-28 animate-pulse rounded-full bg-canvas-subtle" />
        <div className="h-10 w-28 animate-pulse rounded-full bg-canvas-subtle" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="rounded-2xl bg-surface p-6 shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-6 w-3/4 animate-pulse rounded-md bg-canvas-subtle" />
                <div className="h-4 w-2/5 animate-pulse rounded-md bg-canvas-subtle" />
              </div>
              <div className="h-6 w-24 shrink-0 animate-pulse rounded-full bg-canvas-subtle" />
            </div>

            <div className="mt-5 space-y-2.5">
              <div className="h-4 w-3/5 animate-pulse rounded-md bg-canvas-subtle" />
              <div className="h-3.5 w-44 animate-pulse rounded-md bg-canvas-subtle" />
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <div className="h-10 w-24 animate-pulse rounded-[10px] bg-canvas-subtle" />
              <div className="h-5 w-32 animate-pulse rounded-md bg-canvas-subtle" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function MinhasCandidaturasPage() {
  const navigate = useNavigate()

  const [candidaturas, setCandidaturas] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')
  const [filtro, setFiltro] = useState('todas')
  const [expandedMessages, setExpandedMessages] = useState(() => new Set())

  const [retirando, setRetirando] = useState(null)
  const [displayRetirando, setDisplayRetirando] = useState(null)
  const [withdrawing, setWithdrawing] = useState(false)
  const [withdrawError, setWithdrawError] = useState('')
  const [feedback, setFeedback] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setErro('')
    try {
      const data = await api.get('/api/candidaturas/minhas')
      setCandidaturas(Array.isArray(data) ? data : [])
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar suas candidaturas.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (retirando) {
      setDisplayRetirando(retirando)
    }
  }, [retirando])

  useEffect(() => {
    if (!feedback) return undefined
    const timer = setTimeout(() => setFeedback(''), 6000)
    return () => clearTimeout(timer)
  }, [feedback])

  const counts = useMemo(() => {
    const summary = {
      todas: candidaturas.length,
      pendente: 0,
      aprovado: 0,
      rejeitado: 0,
    }
    for (const item of candidaturas) {
      if (item.status === 'pendente') summary.pendente += 1
      else if (item.status === 'aprovado') summary.aprovado += 1
      else if (item.status === 'rejeitado') summary.rejeitado += 1
    }
    return summary
  }, [candidaturas])

  const filtered = useMemo(() => {
    if (filtro === 'todas') return candidaturas
    return candidaturas.filter((item) => item.status === filtro)
  }, [candidaturas, filtro])

  function toggleMessage(candidaturaId) {
    setExpandedMessages((prev) => {
      const next = new Set(prev)
      if (next.has(candidaturaId)) next.delete(candidaturaId)
      else next.add(candidaturaId)
      return next
    })
  }

  function openWithdrawModal(candidatura) {
    setWithdrawError('')
    setRetirando(candidatura)
  }

  function closeWithdrawModal() {
    if (withdrawing) return
    setWithdrawError('')
    setRetirando(null)
  }

  async function handleConfirmWithdraw() {
    if (!retirando || withdrawing) return
    const targetId = retirando.id
    setWithdrawing(true)
    setWithdrawError('')

    try {
      await api.delete(`/api/candidaturas/${targetId}`)
      setCandidaturas((prev) => prev.filter((item) => item.id !== targetId))
      setExpandedMessages((prev) => {
        if (!prev.has(targetId)) return prev
        const next = new Set(prev)
        next.delete(targetId)
        return next
      })
      setRetirando(null)
      setFeedback('Candidatura retirada com sucesso.')
    } catch (err) {
      setWithdrawError(err.message || 'Não foi possível retirar esta candidatura.')
      if (err.status === 400 || err.status === 404 || err.status === 409) {
        loadData()
      }
    } finally {
      setWithdrawing(false)
    }
  }

  const activeRetirando = retirando || displayRetirando

  return (
    <div className="page-enter">
      <header className="max-w-2xl">
        <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink sm:text-[32px]">
          Minhas candidaturas
        </h1>
        <p className="mt-2 text-sm leading-[1.5] text-ink-muted sm:text-[15px]">
          Acompanhe o andamento dos seus processos seletivos.
        </p>
      </header>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="page-enter mt-6 flex items-center justify-between gap-3 rounded-xl border border-success/20 bg-success-bg px-4 py-3 text-sm font-medium text-success"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback('')}
            aria-label="Fechar aviso"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-success/80 transition-[color,scale] duration-250 hover:scale-110 hover:text-success active:scale-95 focus-visible:outline-2 focus-visible:outline-success motion-reduce:transition-none"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}

      {loading ? (
        <CandidaturasSkeleton />
      ) : erro ? (
        <div className="mt-8">
          <EmptyState
            icon={AlertCircle}
            title="Não foi possível carregar suas candidaturas"
            description={erro}
            actionLabel="Tentar novamente"
            onAction={loadData}
          />
        </div>
      ) : candidaturas.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Send}
            title="Você ainda não se candidatou a nenhuma vaga"
            description="Explore as oportunidades abertas e envie sua primeira candidatura."
            actionLabel="Explorar vagas"
            actionVariant="primary"
            onAction={() => navigate('/home/aluno')}
          />
        </div>
      ) : (
        <div className="mt-8">
          <div
            role="tablist"
            aria-label="Filtrar candidaturas por status"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = filtro === tab.value
              const count = counts[tab.value]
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
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {filtered.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={SearchX}
                title={EMPTY_FILTER_TITLES[filtro] || 'Nenhuma candidatura encontrada'}
                description="Altere o filtro acima para visualizar suas outras candidaturas."
                actionLabel="Ver todas as candidaturas"
                onAction={() => setFiltro('todas')}
              />
            </div>
          ) : (
            <div className="page-enter mt-6 grid grid-cols-1 items-start gap-6 md:grid-cols-2">
              {filtered.map((item) => {
                const empresaNome = item.nome_empresa || 'Empresa'
                const modalidade = TIPO_LABEL[item.tipo] || item.tipo || 'Modalidade não informada'
                const bolsa = item.bolsa?.trim() || 'A combinar'
                const dataEnvio = formatDate(item.criado_em)
                const hasMensagem = Boolean(item.mensagem?.trim())
                const isExpanded = expandedMessages.has(item.id)

                return (
                  <article
                    key={item.id}
                    className="flex flex-col rounded-2xl bg-surface p-6 shadow-card transition-[box-shadow,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-card-elevated motion-reduce:transition-none"
                  >
                    {/* Zona 1: Identidade da vaga + Status */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                          <Link
                            to={`/vagas/${item.vaga_id}`}
                            className="transition-colors duration-250 hover:text-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            {item.titulo}
                          </Link>
                        </h2>

                        <div className="mt-1.5">
                          {item.empresa_id ? (
                            <Link
                              to={`/empresas/${item.empresa_id}`}
                              className="group relative inline-block text-[15px] font-medium leading-[1.4] text-ink-muted transition-colors duration-300 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                              {empresaNome}
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                              />
                            </Link>
                          ) : (
                            <p className="text-[15px] font-medium leading-[1.4] text-ink-muted">
                              {empresaNome}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <StatusBadge status={item.status} />
                        {item.vaga_status === 'encerrada' && <StatusBadge status="encerrada" />}
                      </div>
                    </div>

                    {/* Zona 2: Metadados objetivos + Carimbo temporal */}
                    <div className="mt-5 space-y-2">
                      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm leading-[1.45]">
                        <span className="font-semibold tabular-nums text-ink">{bolsa}</span>
                        <span aria-hidden="true" className="text-ink-subtle">
                          ·
                        </span>
                        <span className="font-normal text-ink-muted">{modalidade}</span>
                        {item.localizacao && (
                          <>
                            <span aria-hidden="true" className="text-ink-subtle">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1 font-normal text-ink-muted">
                              <MapPin
                                className="h-3.5 w-3.5 shrink-0 text-ink-subtle"
                                strokeWidth={1.6}
                                aria-hidden="true"
                              />
                              {item.localizacao}
                            </span>
                          </>
                        )}
                      </p>

                      {dataEnvio && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-normal tabular-nums leading-[1.4] text-ink-subtle">
                          <Calendar
                            className="h-3.5 w-3.5 shrink-0"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                          <span>Candidatura enviada em {dataEnvio}</span>
                        </p>
                      )}
                    </div>

                    {/* Zona 3: Mensagem enviada (progressive disclosure) */}
                    {hasMensagem && (
                      <div className="mt-4">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={`mensagem-${item.id}`}
                          onClick={() => toggleMessage(item.id)}
                          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors duration-250 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                          <MessageSquareText
                            className="h-3.5 w-3.5 shrink-0"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{isExpanded ? 'Ocultar mensagem' : 'Ver mensagem enviada'}</span>
                          <ChevronDown
                            className={[
                              'h-3.5 w-3.5 shrink-0 transition-[rotate] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                              isExpanded ? 'rotate-180' : '',
                            ].join(' ')}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </button>

                        <div
                          id={`mensagem-${item.id}`}
                          aria-hidden={!isExpanded}
                          inert={!isExpanded}
                          className={[
                            'grid transition-[grid-template-rows] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                            isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                          ].join(' ')}
                        >
                          <div className="overflow-hidden">
                            <div
                              className={[
                                'pt-2.5 transition-[opacity,translate] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                                isExpanded ? 'translate-y-0 opacity-100' : '-translate-y-1.5 opacity-0',
                              ].join(' ')}
                            >
                              <p className="whitespace-pre-line rounded-xl bg-canvas-subtle px-4 py-3 text-sm font-normal leading-[1.6] text-ink-muted">
                                {item.mensagem}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Zona 4: Rodapé de ações (separação segura entre navegação e retirada) */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                      <Link
                        to={`/vagas/${item.vaga_id}`}
                        className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                      >
                        Ver vaga
                      </Link>

                      {item.status === 'pendente' && (
                        <button
                          type="button"
                          onClick={() => openWithdrawModal(item)}
                          className="group relative inline-flex min-h-10 cursor-pointer items-center px-1 text-sm font-medium text-danger transition-[scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger motion-reduce:transition-none"
                        >
                          <span>Retirar candidatura</span>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-1 bottom-2 h-[1.5px] origin-left scale-x-0 bg-danger transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                          />
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      )}

      <Modal
        open={Boolean(retirando)}
        onClose={closeWithdrawModal}
        dismissible={!withdrawing}
        title="Retirar candidatura?"
        description={
          activeRetirando
            ? `Você deixará de participar do processo seletivo para ${activeRetirando.titulo} em ${activeRetirando.nome_empresa || 'esta empresa'}. Se a vaga continuar aberta, poderá se candidatar novamente depois.`
            : ''
        }
      >
        {withdrawError && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-danger/20 bg-danger-bg px-4 py-3 text-sm leading-[1.5] text-danger"
          >
            {withdrawError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button variant="secondary" onClick={closeWithdrawModal} disabled={withdrawing}>
            Manter candidatura
          </Button>
          <Button variant="danger" onClick={handleConfirmWithdraw} isLoading={withdrawing}>
            Retirar candidatura
          </Button>
        </div>
      </Modal>
    </div>
  )
}
