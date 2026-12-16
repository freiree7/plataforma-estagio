import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowUpDown,
  Briefcase,
  Check,
  ChevronDown,
  Search,
  SearchX,
  X,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useDismiss } from '../hooks/useDismiss'
import { useSavedVagas } from '../hooks/useSavedVagas'
import { api } from '../services/api'
import { normalizeText, parseBolsa } from '../lib/format'
import { EmptyState } from '../components/ui/EmptyState'
import { FilterPill } from '../components/ui/FilterPill'
import { PopoverPanel } from '../components/ui/PopoverPanel'
import { VagaCard } from '../components/vagas/VagaCard'
import { ApplyJobModal } from '../components/vagas/ApplyJobModal'

const MODALIDADE_OPTIONS = [
  { value: 'remoto', label: 'Remoto' },
  { value: 'hibrido', label: 'Híbrido' },
  { value: 'presencial', label: 'Presencial' },
]

const BOLSA_OPTIONS = [
  { value: 'min-1000', label: 'A partir de R$ 1.000' },
  { value: 'min-1500', label: 'A partir de R$ 1.500' },
  { value: 'min-2000', label: 'A partir de R$ 2.000' },
  { value: 'combinar', label: 'A combinar' },
]

const SORT_OPTIONS = [
  { value: 'match', label: 'Maior compatibilidade' },
  { value: 'recentes', label: 'Mais recentes' },
  { value: 'bolsa', label: 'Maior bolsa' },
]

function matchScore(vaga) {
  const total = vaga.match?.total || 0
  if (!total) return -1
  return (vaga.match.compativeis || 0) / total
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
        aria-label="Ordenar vagas"
        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium leading-[1.4] text-ink-muted transition-[color,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-ink active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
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

const FILTER_TRANSITION_MS = 260

function VagaSkeletonGrid({ count = 4 }) {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando vagas"
      className="filter-skeleton-in grid grid-cols-1 gap-6 md:grid-cols-2"
    >
      {Array.from({ length: count }).map((_, index) => (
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

export function HomeAlunoPage() {
  const { user } = useAuth()
  const { isSaved, toggleSave } = useSavedVagas(user?.id)

  const [vagas, setVagas] = useState([])
  const [candidaturasByVaga, setCandidaturasByVaga] = useState({})
  const [habilidadeOptions, setHabilidadeOptions] = useState([])

  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')

  const [busca, setBusca] = useState('')
  const [modalidade, setModalidade] = useState('')
  const [habilidade, setHabilidade] = useState('')
  const [localizacao, setLocalizacao] = useState('')
  const [bolsa, setBolsa] = useState('')
  const [ordem, setOrdem] = useState('match')
  const [isFiltering, setIsFiltering] = useState(false)

  const [vagaSelecionada, setVagaSelecionada] = useState(null)
  const filterTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (filterTimerRef.current) clearTimeout(filterTimerRef.current)
    }
  }, [])

  const triggerFilterTransition = useCallback(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    setIsFiltering(true)
    if (filterTimerRef.current) clearTimeout(filterTimerRef.current)
    filterTimerRef.current = setTimeout(() => {
      setIsFiltering(false)
      filterTimerRef.current = null
    }, FILTER_TRANSITION_MS)
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    setErro('')
    try {
      const [vagasData, candidaturasData, habilidadesData] = await Promise.all([
        api.get('/api/vagas'),
        api.get('/api/candidaturas/minhas'),
        api.get('/api/habilidades'),
      ])

      setVagas(Array.isArray(vagasData) ? vagasData : [])

      const statusMap = {}
      if (Array.isArray(candidaturasData)) {
        for (const item of candidaturasData) {
          statusMap[item.vaga_id] = item.status
        }
      }
      setCandidaturasByVaga(statusMap)

      const flattened = Object.values(habilidadesData || {})
        .flat()
        .map((item) => ({ value: String(item.id), label: item.nome }))
        .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))
      setHabilidadeOptions(flattened)
    } catch (err) {
      setErro(err.message || 'Ocorreu um erro ao buscar as vagas disponíveis.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const localizacaoOptions = useMemo(() => {
    const unique = new Map()
    for (const vaga of vagas) {
      const raw = vaga.localizacao?.trim()
      if (!raw) continue
      const key = normalizeText(raw)
      if (!unique.has(key)) {
        unique.set(key, raw)
      }
    }
    return [...unique.entries()]
      .sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
      .map(([value, label]) => ({ value, label }))
  }, [vagas])

  const hasActiveFilters = Boolean(busca.trim() || modalidade || habilidade || localizacao || bolsa)

  const filteredVagas = useMemo(() => {
    const query = normalizeText(busca)
    const habilidadeId = habilidade ? Number(habilidade) : null

    const result = vagas.filter((vaga) => {
      if (query) {
        const haystack = normalizeText(
          `${vaga.titulo} ${vaga.nome_fantasia || ''} ${vaga.nome_empresa || ''} ${vaga.localizacao || ''} ${vaga.descricao || ''}`,
        )
        if (!haystack.includes(query)) return false
      }

      if (modalidade && vaga.tipo !== modalidade) return false

      if (habilidadeId && !vaga.habilidades_obrigatorias_ids?.includes(habilidadeId)) {
        return false
      }

      if (localizacao && normalizeText(vaga.localizacao || '') !== localizacao) {
        return false
      }

      if (bolsa) {
        const valor = parseBolsa(vaga.bolsa)
        if (bolsa === 'combinar' && valor !== null) return false
        if (bolsa === 'min-1000' && (valor === null || valor < 1000)) return false
        if (bolsa === 'min-1500' && (valor === null || valor < 1500)) return false
        if (bolsa === 'min-2000' && (valor === null || valor < 2000)) return false
      }

      return true
    })

    return result.sort((a, b) => {
      if (ordem === 'bolsa') {
        const valorA = parseBolsa(a.bolsa) ?? -1
        const valorB = parseBolsa(b.bolsa) ?? -1
        if (valorB !== valorA) return valorB - valorA
      } else if (ordem === 'match') {
        const scoreDiff = matchScore(b) - matchScore(a)
        if (scoreDiff !== 0) return scoreDiff
        const countDiff = (b.match?.compativeis || 0) - (a.match?.compativeis || 0)
        if (countDiff !== 0) return countDiff
      }

      return new Date(b.criado_em || 0).getTime() - new Date(a.criado_em || 0).getTime()
    })
  }, [vagas, busca, modalidade, habilidade, localizacao, bolsa, ordem])

  function handleModalidadeChange(next) {
    if (next === modalidade) return
    setModalidade(next)
    triggerFilterTransition()
  }

  function handleHabilidadeChange(next) {
    if (next === habilidade) return
    setHabilidade(next)
    triggerFilterTransition()
  }

  function handleLocalizacaoChange(next) {
    if (next === localizacao) return
    setLocalizacao(next)
    triggerFilterTransition()
  }

  function handleBolsaChange(next) {
    if (next === bolsa) return
    setBolsa(next)
    triggerFilterTransition()
  }

  function handleOrdemChange(next) {
    if (next === ordem) return
    setOrdem(next)
    triggerFilterTransition()
  }

  function clearFilters() {
    setBusca('')
    setModalidade('')
    setHabilidade('')
    setLocalizacao('')
    setBolsa('')
    triggerFilterTransition()
  }

  function handleApplySuccess(vagaId, status) {
    setCandidaturasByVaga((prev) => ({ ...prev, [vagaId]: status }))
  }

  const filterTransitionKey = `${modalidade}|${habilidade}|${localizacao}|${bolsa}|${ordem}`
  const skeletonCount = Math.min(Math.max(filteredVagas.length || 2, 2), 4)

  const countLabel =
    filteredVagas.length === 1
      ? '1 vaga disponível'
      : `${filteredVagas.length} vagas disponíveis`

  return (
    <>
      <header className="max-w-2xl">
        <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink sm:text-[32px]">
          Vagas de estágio
        </h1>
        <p className="mt-2 text-sm leading-[1.5] text-ink-muted sm:text-[15px]">
          Explore oportunidades abertas e compare os requisitos com as habilidades do seu perfil.
        </p>
      </header>

      <section aria-label="Busca e filtros" className="mt-8 space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-subtle"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por cargo, empresa ou localização"
            aria-label="Buscar vagas"
            className="h-12 w-full rounded-xl border border-border bg-surface pl-11 pr-10 text-sm leading-[1.5] text-ink placeholder:text-ink-subtle shadow-[0_1px_2px_rgb(28_25_23/0.04)] transition-[border-color,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-ink/30 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 motion-reduce:transition-none"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-[color,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <FilterPill
            label="Modalidade"
            allLabel="Todas as modalidades"
            options={MODALIDADE_OPTIONS}
            value={modalidade}
            onChange={handleModalidadeChange}
          />
          <FilterPill
            label="Habilidade"
            allLabel="Todas as habilidades"
            options={habilidadeOptions}
            value={habilidade}
            onChange={handleHabilidadeChange}
            searchable
            searchPlaceholder="Buscar habilidade"
            emptyLabel="Nenhuma habilidade encontrada"
          />
          <FilterPill
            label="Localização"
            allLabel="Todas as localizações"
            options={localizacaoOptions}
            value={localizacao}
            onChange={handleLocalizacaoChange}
          />
          <FilterPill
            label="Bolsa"
            allLabel="Qualquer bolsa"
            options={BOLSA_OPTIONS}
            value={bolsa}
            onChange={handleBolsaChange}
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="filter-label-in group relative ml-1 inline-flex min-h-10 cursor-pointer items-center px-2 text-sm font-medium text-ink-muted transition-colors duration-300 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Limpar filtros
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 bottom-2 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
              />
            </button>
          )}
        </div>
      </section>

      <section aria-label="Lista de vagas" className="mt-8">
        {!loading && !erro && vagas.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p
              key={isFiltering ? 'filtering' : countLabel}
              className="filter-label-in text-sm tabular-nums text-ink-muted"
            >
              {isFiltering ? 'Atualizando vagas...' : countLabel}
            </p>
            <SortDropdown value={ordem} onChange={handleOrdemChange} />
          </div>
        )}

        {loading ? (
          <VagaSkeletonGrid />
        ) : erro ? (
          <EmptyState
            icon={AlertCircle}
            title="Não foi possível carregar as vagas"
            description={erro}
            actionLabel="Tentar novamente"
            onAction={loadData}
          />
        ) : vagas.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="Nenhuma vaga aberta no momento"
            description="Assim que novas oportunidades forem publicadas pelas empresas, elas aparecerão aqui."
          />
        ) : isFiltering ? (
          <VagaSkeletonGrid count={skeletonCount} />
        ) : filteredVagas.length === 0 ? (
          <div key={filterTransitionKey} className="filter-results-in">
            <EmptyState
              icon={SearchX}
              title="Nenhuma vaga encontrada"
              description="Tente ajustar a busca ou remover alguns filtros para ver mais oportunidades."
              actionLabel="Limpar filtros"
              onAction={clearFilters}
            />
          </div>
        ) : (
          <div key={filterTransitionKey} className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredVagas.map((vaga, index) => (
              <div
                key={vaga.id}
                style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }}
                className="filter-results-in flex flex-col [&>article]:flex-1"
              >
                <VagaCard
                  vaga={vaga}
                  candidaturaStatus={candidaturasByVaga[vaga.id]}
                  saved={isSaved(vaga.id)}
                  onToggleSave={toggleSave}
                  onApply={setVagaSelecionada}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      <ApplyJobModal
        vaga={vagaSelecionada}
        open={Boolean(vagaSelecionada)}
        onClose={() => setVagaSelecionada(null)}
        onSuccess={handleApplySuccess}
      />
    </>
  )
}
