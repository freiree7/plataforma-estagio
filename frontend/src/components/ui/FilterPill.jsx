import { useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { PopoverPanel } from './PopoverPanel'
import { useDismiss } from '../../hooks/useDismiss'

/** Filtro em formato de pílula com lista de opções. value '' = sem filtro. */
export function FilterPill({ label, allLabel, options, value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useDismiss(ref, open, () => setOpen(false))

  const selected = options.find((option) => option.value === value)
  const active = Boolean(selected)
  const listId = `filter-${label}`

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
          'inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-medium leading-[1.4]',
          'transition-[color,border-color,background-color,box-shadow,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          'active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
          active
            ? 'border-ink bg-ink text-white hover:shadow-[var(--shadow-button-hover)]'
            : 'border-ink/12 bg-surface text-ink hover:border-ink/40 hover:shadow-[0_4px_12px_-4px_rgb(28_25_23/0.18)]',
        ].join(' ')}
      >
        <span className="max-w-[160px] truncate">{selected ? selected.label : label}</span>
        <ChevronDown
          className={[
            'h-4 w-4 transition-[rotate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            open ? 'rotate-180' : '',
          ].join(' ')}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      <PopoverPanel open={open} className="max-h-72 w-60 overflow-y-auto p-1.5">
        <ul id={listId} role="listbox" aria-label={label}>
          {[{ value: '', label: allLabel }, ...options].map((option) => {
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
      </PopoverPanel>
    </div>
  )
}
