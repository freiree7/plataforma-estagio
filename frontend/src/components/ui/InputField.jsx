import { useEffect, useState } from 'react'

export function InputField({
  id,
  label,
  helperText,
  error,
  className = '',
  inputClassName = '',
  ...props
}) {
  const hasError = Boolean(error)
  const [renderedError, setRenderedError] = useState(error || '')

  useEffect(() => {
    if (error) setRenderedError(error)
  }, [error])

  const describedBy = [
    hasError ? `${id}-error` : null,
    helperText && !hasError ? `${id}-helper` : null,
  ]
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <div className={[helperText ? 'pb-4' : '', className].filter(Boolean).join(' ')}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-semibold leading-[1.4] tracking-[-0.005em] text-ink"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        className={[
          'min-h-11 w-full rounded-[10px] border bg-surface px-3.5 py-2.5 text-base leading-[1.4] text-ink placeholder:text-ink-subtle/80 sm:text-sm',
          'transition-[border-color,box-shadow] duration-600 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none',
          'focus:outline-none focus:ring-2',
          hasError
            ? 'border-danger/70 ring-2 ring-danger/12 focus:border-danger focus:ring-danger/20'
            : 'border-ink/12 hover:border-ink/25 focus:border-ink focus:ring-ink/10',
          'disabled:cursor-not-allowed disabled:bg-canvas-subtle disabled:text-ink-muted',
          inputClassName,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      />
      <div className="relative mt-1.5 h-[18px] overflow-hidden">
        {helperText && (
          <p
            id={`${id}-helper`}
            aria-hidden={hasError}
            className={[
              'absolute inset-x-0 top-0 text-xs leading-[1.4] text-ink-subtle transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
              hasError
                ? 'pointer-events-none translate-y-2 opacity-0 delay-0'
                : 'translate-y-0 opacity-100 delay-150',
            ].join(' ')}
          >
            {helperText}
          </p>
        )}
        <p
          id={`${id}-error`}
          role={hasError ? 'alert' : undefined}
          aria-hidden={!hasError}
          className={[
            'absolute inset-x-0 top-0 text-xs leading-[1.4] text-danger transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            hasError
              ? 'translate-y-0 opacity-100 delay-150'
              : 'pointer-events-none -translate-y-2 opacity-0 delay-0',
          ].join(' ')}
        >
          {renderedError}
        </p>
      </div>
    </div>
  )
}
