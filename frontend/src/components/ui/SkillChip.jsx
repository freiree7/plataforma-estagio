import { Check, X } from 'lucide-react'
import { SkillIcon } from './SkillIcon'

const SIZE_STYLES = {
  sm: {
    chip: 'gap-2 py-1.5 text-sm leading-[1.35]',
    pad: 'px-3.5',
    padRemove: 'pl-3.5 pr-2',
    icon: 'h-4 w-4 shrink-0',
    removeBtn: 'h-4 w-4',
    removeIcon: 'h-3 w-3',
  },
  md: {
    chip: 'gap-2.5 py-2 text-[15px] leading-[1.35]',
    pad: 'px-4.5',
    padRemove: 'pl-4.5 pr-2.5',
    icon: 'h-[19px] w-[19px] shrink-0',
    removeBtn: 'h-5 w-5',
    removeIcon: 'h-3.5 w-3.5',
  },
}

/** Chip de habilidade em modo leitura, removível ou seleção interativa, com ícone opcional. */
export function SkillChip({
  label,
  category,
  size = 'sm',
  showIcon = true,
  iconTone,
  interactive = false,
  selected = false,
  matched = false,
  onToggle,
  onRemove,
  className = '',
}) {
  const styles = SIZE_STYLES[size] || SIZE_STYLES.sm

  const iconNode = showIcon ? (
    <SkillIcon
      name={label}
      category={category}
      tone={selected ? 'mono' : iconTone}
      className={styles.icon}
    />
  ) : null

  if (!interactive) {
    return (
      <span
        className={[
          'inline-flex items-center rounded-full font-medium',
          styles.chip,
          onRemove ? styles.padRemove : styles.pad,
          matched
            ? 'border border-success/20 bg-success-bg text-success'
            : 'border border-ink/10 bg-canvas-subtle text-ink',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {iconNode}
        <span>{label}</span>
        {matched && !onRemove && (
          <>
            <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
            <span className="sr-only"> (no seu perfil)</span>
          </>
        )}
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remover ${label}`}
            className={[
              'flex cursor-pointer items-center justify-center rounded-full text-ink-muted transition-[color,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink motion-reduce:transition-none',
              styles.removeBtn,
            ].join(' ')}
          >
            <X className={styles.removeIcon} strokeWidth={2} aria-hidden="true" />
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
        'inline-flex cursor-pointer items-center rounded-full border font-medium',
        styles.chip,
        styles.pad,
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
      {iconNode}
      <span>{label}</span>
    </button>
  )
}
