/** Chip de habilidade em modo leitura ou seleção interativa. */
export function SkillChip({
  label,
  interactive = false,
  selected = false,
  matched = false,
  onToggle,
  className = '',
}) {
  if (!interactive) {
    return (
      <span
        className={[
          'inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium leading-[1.4]',
          matched
            ? 'bg-success-bg text-success'
            : 'border border-ink/10 bg-canvas-subtle text-ink',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {label}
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
