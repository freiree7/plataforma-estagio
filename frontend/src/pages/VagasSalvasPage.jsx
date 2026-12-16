import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowUpDown,
  Bookmark,
  Check,
  ChevronDown,
  Undo2,
  X,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useDismiss } from '../hooks/useDismiss'
import { writeSavedCache } from '../hooks/useSavedVagas'
import { api } from '../services/api'
import { parseBolsa } from '../lib/format'
import { EmptyState } from '../components/ui/EmptyState'
import { PopoverPanel } from '../components/ui/PopoverPanel'
import { VagaCard } from '../components/vagas/VagaCard'
import { ApplyJobModal } from '../components/vagas/ApplyJobModal'

const SORT_OPTIONS = [
  { value: 'match', label: 'Maior compatibilidade' },
  { value: 'recentes', label: 'Salvas recentemente' },
  { value: 'prazo', label: 'Prazo mais próximo' },
  { value: 'bolsa', label: 'Maior bolsa' },
]

function matchScore(vaga) {
  const total = vaga.match?.total || 0
  if (!total) return -1
  return (vaga.match.compativeis || 0) / total
}

function parsePrazoTimestamp(prazo) {
  if (!prazo) return null
  const match = String(prazo).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null
  const time = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])).getTime()
  return Number.isNaN(time) ? null : time
}

function SortDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useDismiss(ref, open, () => setOpen(false))

  const current = SORT_OPTIONS.find((option) => option.value === value) || SORT_OPTIONS[0]

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Ordenar vagas salvas"
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium leading-[1.4] text-ink-muted transition-[color,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-ink active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
      >
        <ArrowUpDown className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>{current.label}</span>
        <ChevronDown
          className={[
            'h-4 w-4 transition-[rotate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            open ? 'rotate-180' : '',
          ].join(' ')}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      <PopoverPanel open={open} align="right" className="w-56 p-1.5">
        <ul role="listbox" aria-label="Ordenar por">
          {SORT_OPTIONS.map((option) => {
            const isSelected = option.value === value
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                  className={[
                    'flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm leading-[1.4]',
                    'transition-[color,translate] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-0.5 hover:text-ink focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none',
                    isSelected ? 'text-ink' : 'text-ink-muted',
                  ].join(' ')}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </PopoverPanel>
    </div>
  )
}

function VagasSalvasSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando vagas salvas"
      className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="rounded-2xl bg-surface p-6 shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div className="w-full space-y-2.5">
              <div className="h-5 w-3/4 animate-pulse rounded-md bg-canvas-subtle" />
              <div className="h-4 w-1/3 animate-pulse rounded-md bg-canvas-subtle" />
            </div>
            <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-canvas-subtle" />
          </div>
          <div className="mt-5 space-y-2">
            <div className="h-4 w-1/2 animate-pulse rounded-md bg-canvas-subtle" />
            <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-canvas-subtle" />
          </div>
          <div className="mt-4 h-6 w-44 animate-pulse rounded-full bg-canvas-subtle" />
          <div className="mt-6 flex items-center justify-between gap-3">
            <div className="h-9 w-28 animate-pulse rounded-[10px] bg-canvas-subtle" />
            <div className="h-9 w-32 animate-pulse rounded-[10px] bg-canvas-subtle" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function VagasSalvasPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [vagas, setVagas] = useState([])
  const [candidaturasByVaga, setCandidaturasByVaga] = useState({})
  const [ordem, setOrdem] = useState('match')
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')
  const [actionError, setActionError] = useState('')
  const [lastRemoved, setLastRemoved] = useState(null)
  const [vagaSelecionada, setVagaSelecionada] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setErro('')
    setActionError('')
    try {
      const [vagasData, candidaturasData] = await Promise.all([
        api.get('/api/vagas-salvas'),
        api.get('/api/candidaturas/minhas'),
      ])

      const list = Array.isArray(vagasData) ? vagasData : []
      setVagas(list)
      writeSavedCache(
        user?.id,
        list.map((item) => item.id),
      )

      const statusMap = {}
      if (Array.isArray(candidaturasData)) {
        for (const item of candidaturasData) {
          statusMap[item.vaga_id] = item.status
        }
      }
      setCandidaturasByVaga(statusMap)
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar suas vagas salvas.')
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (!lastRemoved) return undefined
    const timer = setTimeout(() => setLastRemoved(null), 6000)
    return () => clearTimeout(timer)
  }, [lastRemoved])

  const sortedVagas = useMemo(() => {
    return [...vagas].sort((a, b) => {
      if (ordem === 'bolsa') {
        const valorA = parseBolsa(a.bolsa) ?? -1
        const valorB = parseBolsa(b.bolsa) ?? -1
        if (valorB !== valorA) return valorB - valorA
      } else if (ordem === 'prazo') {
        const prazoA = parsePrazoTimestamp(a.prazo_inscricao)
        const prazoB = parsePrazoTimestamp(b.prazo_inscricao)
        if (prazoA !== null && prazoB !== null && prazoA !== prazoB) return prazoA - prazoB
        if (prazoA !== null && prazoB === null) return -1
        if (prazoA === null && prazoB !== null) return 1
      } else if (ordem === 'match') {
        const scoreDiff = matchScore(b) - matchScore(a)
        if (scoreDiff !== 0) return scoreDiff
        const countDiff = (b.match?.compativeis || 0) - (a.match?.compativeis || 0)
        if (countDiff !== 0) return countDiff
      }

      return new Date(b.salvo_em || b.criado_em || 0).getTime() - new Date(a.salvo_em || a.criado_em || 0).getTime()
    })
  }, [vagas, ordem])

  async function handleRemoveSaved(vagaId) {
    const id = Number(vagaId)
    const index = vagas.findIndex((item) => Number(item.id) === id)
    if (index === -1) return

    const removedVaga = vagas[index]
    const nextList = vagas.filter((item) => Number(item.id) !== id)

    setActionError('')
    setVagas(nextList)
    writeSavedCache(
      user?.id,
      nextList.map((item) => item.id),
    )
    setLastRemoved({ vaga: removedVaga, index })

    try {
      await api.delete(`/api/vagas-salvas/${id}`)
    } catch (err) {
      setVagas((prev) => {
        if (prev.some((item) => Number(item.id) === id)) return prev
        const restored = [...prev]
        restored.splice(Math.min(index, restored.length), 0, removedVaga)
        writeSavedCache(
          user?.id,
          restored.map((item) => item.id),
        )
        return restored
      })
      setLastRemoved((prev) => (Number(prev?.vaga?.id) === id ? null : prev))
      setActionError(err.message || 'Não foi possível remover a vaga dos salvos.')
    }
  }

  async function handleUndoRemove() {
    if (!lastRemoved) return
    const { vaga, index } = lastRemoved
    const id = Number(vaga.id)

    setActionError('')
    setLastRemoved(null)
    setVagas((prev) => {
      if (prev.some((item) => Number(item.id) === id)) return prev
      const restored = [...prev]
      restored.splice(Math.min(index, restored.length), 0, vaga)
      writeSavedCache(
        user?.id,
        restored.map((item) => item.id),
      )
      return restored
    })

    try {
      await api.post(`/api/vagas-salvas/${id}`)
    } catch (err) {
      setVagas((prev) => {
        const reverted = prev.filter((item) => Number(item.id) !== id)
        writeSavedCache(
          user?.id,
          reverted.map((item) => item.id),
        )
        return reverted
      })
      setActionError(err.message || 'Não foi possível restaurar a vaga salva.')
    }
  }

  function handleApplySuccess(vagaId, status) {
    setCandidaturasByVaga((prev) => ({ ...prev, [vagaId]: status }))
  }

  const countLabel =
    vagas.length === 1 ? '1 vaga salva' : `${vagas.length} vagas salvas`

  return (
    <div className="page-enter">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink sm:text-[32px]">
              Vagas salvas
            </h1>
            {!loading && !erro && vagas.length > 0 && (
              <span className="text-sm font-medium tabular-nums leading-[1.4] text-ink-muted">
                {countLabel}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm leading-[1.5] text-ink-muted sm:text-[15px]">
            Oportunidades que você marcou para revisar ou se candidatar depois.
          </p>
        </div>

        {!loading && !erro && vagas.length > 0 && (
          <div className="self-start sm:self-auto">
            <SortDropdown value={ordem} onChange={setOrdem} />
          </div>
        )}
      </header>

      {actionError && (
        <div
          role="alert"
          className="page-enter mt-6 flex items-center justify-between gap-3 rounded-xl border border-danger/20 bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label="Fechar erro"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-danger/80 transition-[color,scale] duration-250 hover:scale-110 hover:text-danger active:scale-95 focus-visible:outline-2 focus-visible:outline-danger motion-reduce:transition-none"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}

      {lastRemoved && (
        <div
          role="status"
          aria-live="polite"
          className="page-enter mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm shadow-card"
        >
          <span className="text-ink-muted">
            <strong className="font-medium text-ink">{lastRemoved.vaga.titulo}</strong> removida dos
            salvos.
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndoRemove}
              className="group relative inline-flex min-h-8 cursor-pointer items-center gap-1.5 px-2 text-sm font-semibold text-ink transition-[scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
            >
              <Undo2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Desfazer</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 bottom-1 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
              />
            </button>
            <button
              type="button"
              onClick={() => setLastRemoved(null)}
              aria-label="Fechar aviso"
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-[color,scale] duration-250 hover:scale-110 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <VagasSalvasSkeleton />
      ) : erro ? (
        <div className="mt-8">
          <EmptyState
            icon={AlertCircle}
            title="Não foi possível carregar suas vagas salvas"
            description={erro}
            actionLabel="Tentar novamente"
            onAction={loadData}
          />
        </div>
      ) : vagas.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Bookmark}
            title="Nenhuma vaga salva ainda"
            description="Clique no ícone de marcador em qualquer vaga para guardá-la aqui e revisar depois."
            actionLabel="Explorar vagas"
            actionVariant="primary"
            onAction={() => navigate('/home/aluno')}
          />
        </div>
      ) : (
        <div className="page-enter mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {sortedVagas.map((vaga) => (
            <VagaCard
              key={vaga.id}
              vaga={vaga}
              candidaturaStatus={candidaturasByVaga[vaga.id]}
              saved
              onToggleSave={handleRemoveSaved}
              onApply={setVagaSelecionada}
            />
          ))}
        </div>
      )}

      <ApplyJobModal
        vaga={vagaSelecionada}
        open={Boolean(vagaSelecionada)}
        onClose={() => setVagaSelecionada(null)}
        onSuccess={handleApplySuccess}
      />
    </div>
  )
}
