import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Loader2, Plus, Search, X } from 'lucide-react'
import { api } from '../../services/api'
import { useDismiss } from '../../hooks/useDismiss'
import { normalizeText } from '../../lib/format'
import { PopoverPanel } from './PopoverPanel'
import { SkillChip } from './SkillChip'
import { SkillIcon } from './SkillIcon'

const CATEGORIES = [
  'Linguagens',
  'Frameworks e Bibliotecas',
  'Bancos de Dados',
  'Ferramentas e Cloud',
  'Dados e Design',
  'Soft Skills',
  'Outras',
]

const ALIASES = {
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  csharp: 'c#',
  cpp: 'c++',
  reactjs: 'react',
  'react.js': 'react',
  nodejs: 'node.js',
  node: 'node.js',
  nextjs: 'next.js',
  vuejs: 'vue.js',
  tailwind: 'tailwind css',
  dotnet: '.net',
  postgres: 'postgresql',
  mongo: 'mongodb',
  k8s: 'kubernetes',
  gcp: 'google cloud',
  ui: 'ui/ux design',
  ux: 'ui/ux design',
  ml: 'machine learning',
}

function matchesQuery(skillName, normalizedQuery) {
  if (!normalizedQuery) return true
  const normalizedName = normalizeText(skillName)
  if (normalizedName.includes(normalizedQuery)) return true
  const aliasTarget = ALIASES[normalizedQuery]
  return Boolean(aliasTarget && normalizedName.includes(aliasTarget))
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** Seletor inteligente de habilidades com busca, criação sob demanda e agrupamento automático. */
export function SkillSelector({
  catalog = [],
  selectedIds,
  onToggle,
  onSkillCreated,
  autoFocus = false,
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [newCategory, setNewCategory] = useState('Outras')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [removingIds, setRemovingIds] = useState(() => new Set())
  const [recentAddedIds, setRecentAddedIds] = useState(() => new Set())
  const [recentCategories, setRecentCategories] = useState(() => new Set())

  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const timersRef = useRef(new Set())
  const inputId = useId()
  const listId = useId()

  useDismiss(containerRef, open, () => setOpen(false))

  useEffect(() => {
    if (!autoFocus) return undefined
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [autoFocus])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const timer of timers) {
        clearTimeout(timer)
      }
      timers.clear()
    }
  }, [])

  function scheduleTimeout(fn, delay) {
    const timer = setTimeout(() => {
      timersRef.current.delete(timer)
      fn()
    }, delay)
    timersRef.current.add(timer)
  }

  const cleanQuery = query.trim().replace(/\s+/g, ' ')
  const normalizedQuery = normalizeText(cleanQuery)

  const suggestions = useMemo(() => {
    const unselected = catalog.filter((item) => !selectedIds.has(item.id))
    if (!normalizedQuery) return unselected.slice(0, 8)
    return unselected.filter((item) => matchesQuery(item.nome, normalizedQuery)).slice(0, 8)
  }, [catalog, selectedIds, normalizedQuery])

  const exactCatalogMatch = useMemo(() => {
    if (!normalizedQuery) return null
    return (
      catalog.find((item) => normalizeText(item.nome) === normalizedQuery) ||
      (ALIASES[normalizedQuery]
        ? catalog.find((item) => normalizeText(item.nome) === ALIASES[normalizedQuery])
        : null)
    )
  }, [catalog, normalizedQuery])

  const canCreate = cleanQuery.length >= 2 && cleanQuery.length <= 60 && !exactCatalogMatch

  const quickSuggestions = useMemo(() => {
    return catalog.filter((item) => !selectedIds.has(item.id)).slice(0, 8)
  }, [catalog, selectedIds])

  const groupedSelected = useMemo(() => {
    const map = new Map()
    for (const skill of catalog) {
      if (!selectedIds.has(skill.id)) continue
      const category = skill.categoria || 'Outras'
      if (!map.has(category)) map.set(category, [])
      map.get(category).push(skill)
    }

    const ordered = []
    for (const category of CATEGORIES) {
      const items = map.get(category)
      if (items?.length) {
        ordered.push([category, items.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))])
        map.delete(category)
      }
    }
    for (const [category, items] of map.entries()) {
      ordered.push([category, items.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))])
    }
    return ordered
  }, [catalog, selectedIds])

  function markAdded(skillId, category) {
    if (prefersReducedMotion()) return

    const categoryAlreadyPresent = groupedSelected.some(([cat]) => cat === category)
    setRecentAddedIds((prev) => new Set(prev).add(skillId))
    if (!categoryAlreadyPresent) {
      setRecentCategories((prev) => new Set(prev).add(category))
    }

    scheduleTimeout(() => {
      setRecentAddedIds((prev) => {
        if (!prev.has(skillId)) return prev
        const next = new Set(prev)
        next.delete(skillId)
        return next
      })
      if (!categoryAlreadyPresent) {
        setRecentCategories((prev) => {
          if (!prev.has(category)) return prev
          const next = new Set(prev)
          next.delete(category)
          return next
        })
      }
    }, 480)
  }

  function handleAddExisting(skill) {
    markAdded(skill.id, skill.categoria || 'Outras')
    onToggle(skill.id)
    setQuery('')
    setCreateError('')
    setOpen(false)
  }

  function handleRemoveSkill(skillId) {
    if (removingIds.has(skillId)) return
    if (prefersReducedMotion()) {
      onToggle(skillId)
      return
    }

    setRemovingIds((prev) => new Set(prev).add(skillId))
    scheduleTimeout(() => {
      onToggle(skillId)
      setRemovingIds((prev) => {
        if (!prev.has(skillId)) return prev
        const next = new Set(prev)
        next.delete(skillId)
        return next
      })
    }, 230)
  }

  async function handleCreateSkill() {
    if (!canCreate || creating) return
    setCreating(true)
    setCreateError('')
    try {
      const created = await api.post('/api/habilidades', {
        nome: cleanQuery,
        categoria: newCategory,
      })
      if (created?.id) {
        markAdded(created.id, created.categoria || 'Outras')
      }
      onSkillCreated?.(created)
      setQuery('')
      setNewCategory('Outras')
      setOpen(false)
    } catch (err) {
      setCreateError(err.message || 'Não foi possível adicionar essa habilidade.')
    } finally {
      setCreating(false)
    }
  }

  function handleInputKeyDown(event) {
    if (event.key !== 'Enter') return
    event.preventDefault()
    if (exactCatalogMatch && !selectedIds.has(exactCatalogMatch.id)) {
      handleAddExisting(exactCatalogMatch)
      return
    }
    if (suggestions.length === 1 && normalizedQuery) {
      handleAddExisting(suggestions[0])
      return
    }
    if (canCreate) {
      handleCreateSkill()
    }
  }

  return (
    <div className="space-y-5">
      <div ref={containerRef} className="relative">
        <label htmlFor={inputId} className="sr-only">
          Buscar ou adicionar habilidade
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value)
              setCreateError('')
              if (!open) setOpen(true)
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Busque ou adicione uma tecnologia ou habilidade..."
            className="min-h-11 w-full rounded-[10px] border border-ink/12 bg-surface pl-10 pr-10 text-sm leading-[1.4] text-ink placeholder:text-ink-subtle/80 transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-ink/25 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 motion-reduce:transition-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setCreateError('')
                inputRef.current?.focus()
              }}
              aria-label="Limpar busca de habilidades"
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-[color,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>

        <PopoverPanel open={open} className="w-full max-h-80 overflow-y-auto p-2">
          <ul id={listId} role="listbox" aria-label="Sugestões de habilidades">
            {suggestions.map((skill) => (
              <li key={skill.id} role="option" aria-selected={false}>
                <button
                  type="button"
                  onClick={() => handleAddExisting(skill)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm text-ink transition-[color,translate] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-0.5 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    <SkillIcon name={skill.nome} category={skill.categoria} />
                    <span>{skill.nome}</span>
                  </span>
                  <span className="shrink-0 text-xs text-ink-subtle">{skill.categoria}</span>
                </button>
              </li>
            ))}

            {exactCatalogMatch && selectedIds.has(exactCatalogMatch.id) && (
              <li className="px-3 py-2 text-xs text-ink-muted">
                <strong>{exactCatalogMatch.nome}</strong> já está no seu perfil.
              </li>
            )}

            {suggestions.length === 0 && !canCreate && !exactCatalogMatch && (
              <li className="px-3 py-2 text-xs text-ink-muted">
                Digite ao menos 2 caracteres para buscar ou adicionar uma nova habilidade.
              </li>
            )}
          </ul>

          {canCreate && (
            <div className="mt-1.5 rounded-lg bg-canvas-subtle p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-ink">
                  Adicionar <span className="font-semibold">"{cleanQuery}"</span>
                </p>
                <button
                  type="button"
                  onClick={handleCreateSkill}
                  disabled={creating}
                  className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-ink px-3 py-1 text-xs font-medium text-white transition-[background-color,scale,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-ink-hover hover:shadow-[var(--shadow-button-hover)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-55 motion-reduce:transition-none"
                >
                  {creating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{creating ? 'Adicionando...' : 'Adicionar'}</span>
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-medium text-ink-subtle">Categoria:</span>
                {CATEGORIES.map((category) => {
                  const active = newCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setNewCategory(category)}
                      className={[
                        'cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-[1.4]',
                        'transition-[color,border-color,background-color,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] motion-reduce:transition-none',
                        active
                          ? 'border-ink bg-ink text-white'
                          : 'border-ink/12 bg-surface text-ink-muted hover:border-ink/35 hover:text-ink',
                      ].join(' ')}
                    >
                      {category}
                    </button>
                  )
                })}
              </div>

              {createError && (
                <p role="alert" className="mt-2 text-xs font-medium text-danger">
                  {createError}
                </p>
              )}
            </div>
          )}
        </PopoverPanel>
      </div>

      {!query && quickSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-subtle">Sugestões:</span>
          {quickSuggestions.map((skill) => (
            <button
              key={skill.id}
              type="button"
              onClick={() => handleAddExisting(skill)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/12 bg-surface px-3 py-1 text-xs font-medium leading-[1.4] text-ink-muted transition-[border-color,color,box-shadow,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-ink/35 hover:text-ink hover:shadow-[0_4px_10px_-4px_rgb(28_25_23/0.14)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
            >
              <SkillIcon name={skill.nome} category={skill.categoria} className="h-3.5 w-3.5 shrink-0" />
              <span>{skill.nome}</span>
            </button>
          ))}
        </div>
      )}

      {groupedSelected.length > 0 ? (
        <div className="space-y-5 pt-1">
          {groupedSelected.map(([category, items]) => {
            const groupRemoving = items.every((skill) => removingIds.has(skill.id))
            return (
              <div
                key={category}
                className={[
                  'transition-[opacity,translate] duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                  groupRemoving ? '-translate-y-1 opacity-0' : 'translate-y-0 opacity-100',
                  recentCategories.has(category) && !groupRemoving ? 'skill-group-in' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <h3 className="text-xs font-semibold uppercase tracking-[0.04em] text-ink-subtle">
                  {category}
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {items.map((skill) => {
                    const isRemoving = removingIds.has(skill.id)
                    return (
                      <SkillChip
                        key={skill.id}
                        label={skill.nome}
                        category={skill.categoria}
                        onRemove={() => handleRemoveSkill(skill.id)}
                        className={[
                          'transition-[opacity,scale,translate] duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                          isRemoving
                            ? 'pointer-events-none -translate-y-0.5 scale-[0.88] opacity-0'
                            : 'translate-y-0 scale-100 opacity-100',
                          recentAddedIds.has(skill.id) && !isRemoving ? 'skill-chip-in' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="text-sm leading-[1.5] text-ink-subtle">
          Nenhuma habilidade adicionada ainda. Busque acima ou digite para criar uma nova.
        </p>
      )}
    </div>
  )
}
