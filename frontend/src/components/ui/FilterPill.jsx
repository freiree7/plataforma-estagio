import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { PopoverPanel } from './PopoverPanel'
import { useDismiss } from '../../hooks/useDismiss'
import { normalizeText } from '../../lib/format'

/** Filtro em formato de pílula com lista de opções e busca opcional por texto. value '' = sem filtro. */
export function FilterPill({
  label,
  allLabel,
  options,
  value,
  onChange,
  searchable = false,
  searchPlaceholder = 'Buscar...',
  emptyLabel = 'Nenhuma opção encontrada',
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef(null)
  const searchInputRef = useRef(null)

  useDismiss(ref, open, () => setOpen(false))

  useEffect(() => {
    if (!open) {
      setQuery('')
      return undefined
    }
    if (!searchable) return undefined

    const frame = requestAnimationFrame(() => {
      searchInputRef.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [open, searchable])

  const selected = options.find((option) => option.value === value)
  const active = Boolean(selected)
  const listId = `filter-${label}`

  const filteredOptions = useMemo(() => {
    const normalizedQuery = normalizeText(query)
    if (!searchable || !normalizedQuery) {
      return [{ value: '', label: allLabel }, ...options]
    }
    return options.filter((option) => normalizeText(option.label).includes(normalizedQuery))
  }, [allLabel, options, query, searchable])

  function choose(next) {
    onChange(next)
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        className={[
          'relative inline-flex min-h-10 cursor-pointer items-center gap-1.5 overflow-hidden rounded-full border bg-surface px-4 text-sm font-medium leading-[1.4]',
          'transition-[color,border-color,box-shadow,scale] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          'active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
          active
            ? 'border-ink text-white shadow-[0_3px_10px_-2px_rgb(28_25_23/0.22)] hover:shadow-[var(--shadow-button-hover)]'
            : 'border-ink/12 text-ink hover:border-ink/40 hover:shadow-[0_4px_12px_-4px_rgb(28_25_23/0.18)]',
        ].join(' ')}
      >
        <span
          aria-hidden="true"
          className={[
            'pointer-events-none absolute inset-0 rounded-full bg-ink transition-[opacity,scale] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            active ? 'scale-100 opacity-100' : 'scale-[0.94] opacity-0',
          ].join(' ')}
        />
        <span
          key={selected ? selected.value : 'default'}
          className="filter-label-in relative z-10 max-w-[160px] truncate"
        >
          {selected ? selected.label : label}
        </span>
        <ChevronDown
          className={[
            'relative z-10 h-4 w-4 transition-[rotate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            open ? 'rotate-180' : '',
          ].join(' ')}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      <PopoverPanel
        open={open}
        className={searchable ? 'w-64 overflow-hidden p-1.5' : 'max-h-72 w-60 overflow-y-auto p-1.5'}
      >
        {searchable && (
          <div className="px-1 pb-1.5 pt-1">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full rounded-lg border border-border bg-canvas/60 py-1.5 pl-8 pr-7 text-base leading-[1.4] text-ink placeholder:text-ink-subtle transition-[border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus:border-ink focus:bg-surface focus:outline-none focus:ring-2 focus:ring-ink/10 motion-reduce:transition-none sm:text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    searchInputRef.current?.focus({ preventScroll: true })
                  }}
                  aria-label="Limpar busca"
                  className="absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-[color,scale] duration-200 hover:scale-110 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
                >
                  <X className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        {filteredOptions.length === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-ink-subtle">{emptyLabel}</p>
        ) : (
          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            className={searchable ? 'max-h-60 overflow-y-auto' : undefined}
          >
            {filteredOptions.map((option) => {
              const isSelected = option.value === value
              return (
                <li key={option.value || 'all'} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => choose(option.value)}
                    className={[
                      'flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm leading-[1.4]',
                      'transition-[color,translate] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-0.5 hover:text-ink focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none',
                      isSelected ? 'text-ink' : 'text-ink-muted',
                    ].join(' ')}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </PopoverPanel>
    </div>
  )
}
