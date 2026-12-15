import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-ink text-white hover:bg-ink-hover hover:-translate-y-[1px] hover:shadow-[var(--shadow-button-hover)] active:translate-y-0 active:shadow-none focus-visible:outline-ink',
  secondary:
    'border border-ink/12 bg-surface text-ink hover:border-ink/40 hover:-translate-y-[1px] hover:shadow-[var(--shadow-card)] active:translate-y-0 active:shadow-none focus-visible:outline-ink',
  danger:
    'border border-danger/25 bg-danger-bg text-danger hover:border-danger/50 hover:-translate-y-[1px] hover:shadow-[var(--shadow-card)] active:translate-y-0 active:shadow-none focus-visible:outline-danger',
  ghost:
    'text-ink-muted hover:text-ink focus-visible:outline-ink',
}

const SIZES = {
  sm: 'min-h-10 px-4 py-2 text-sm leading-[1.4]',
  md: 'min-h-11 px-5 py-2.5 text-[15px] leading-[1.4]',
  lg: 'min-h-12 px-6 py-3 text-base leading-[1.4]',
}

/** Classes do botão, reutilizáveis em <Link> e <a> estilizados como botão. */
export function buttonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
} = {}) {
  return [
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] font-medium',
    'transition-[background-color,border-color,color,translate,scale,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
    'active:scale-[0.98]',
    'focus-visible:outline-2 focus-visible:outline-offset-2',
    'disabled:pointer-events-none disabled:opacity-55',
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  className = '',
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
