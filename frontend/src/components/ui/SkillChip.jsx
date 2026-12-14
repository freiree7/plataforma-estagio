import { X } from 'lucide-react'

/** Chip de habilidade em modo leitura, removível ou seleção interativa. */
export function SkillChip({
  label,
  interactive = false,
  selected = false,
  matched = false,
  onToggle,
  onRemove,
  className = '',
}) {
  if (!interactive) {
    return (
      <span
        className={[
          'inline-flex items-center gap-1.5 rounded-full py-1.5 text-xs font-medium leading-[1.4]',
          onRemove ? 'pl-3.5 pr-2' : 'px-3.5',
          matched
            ? 'bg-success-bg text-success'
            : 'border border-ink/10 bg-canvas-subtle text-ink',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span>{label}</span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remover ${label}`}
            className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-[color,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink motion-reduce:transition-none"
          >
            <X className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </span>
    )
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={[
        'inline-flex cursor-pointer items-center rounded-full border px-3.5 py-1.5 text-xs font-medium leading-[1.4]',
        'transition-[background-color,border-color,color,box-shadow,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        'active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
        selected
          ? 'border-ink bg-ink text-white hover:shadow-[var(--shadow-button-hover)]'
          : 'border-ink/12 bg-surface text-ink-muted hover:border-ink/40 hover:text-ink hover:shadow-[0_4px_12px_-4px_rgb(28_25_23/0.16)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {label}
    </button>
  )
}
