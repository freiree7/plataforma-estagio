import { Button } from './Button'

/** Estado vazio em 3 partes: ícone calmo, mensagem direta e ação clara. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionVariant = 'secondary',
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-surface px-6 py-14 text-center shadow-card">
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-canvas-subtle text-ink-muted">
          <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
        </div>
      )}
      <h2 className="mt-4 text-lg font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
        {title}
      </h2>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm leading-[1.5] text-ink-muted">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button variant={actionVariant} size="md" onClick={onAction} className="mt-6">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
