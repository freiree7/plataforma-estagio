import { useEffect, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export function PasswordInput({
  id,
  label = 'Senha',
  helperText,
  error,
  className = '',
  ...props
}) {
  const [visible, setVisible] = useState(false)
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
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={hasError}
          aria-describedby={describedBy}
          className={[
            'min-h-11 w-full rounded-[10px] border bg-surface py-2.5 pl-3.5 pr-11 text-base leading-[1.4] text-ink placeholder:text-ink-subtle/80 sm:text-sm',
            'transition-[border-color,box-shadow] duration-600 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none',
            'focus:outline-none focus:ring-2',
            hasError
              ? 'border-danger/70 ring-2 ring-danger/12 focus:border-danger focus:ring-danger/20'
              : 'border-ink/12 hover:border-ink/25 focus:border-ink focus:ring-ink/10',
          ].join(' ')}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-pressed={visible}
          className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[8px] bg-transparent text-ink-subtle transition-[color,scale,filter] duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:text-ink hover:drop-shadow-[0_2px_6px_rgb(17_17_17/0.25)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
        >
          <span className="relative flex h-[18px] w-[18px] items-center justify-center">
            <Eye
              className={[
                'absolute h-[18px] w-[18px] transition-[opacity,scale] duration-360 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                visible
                  ? 'scale-[0.9] opacity-0'
                  : 'scale-100 opacity-100',
              ].join(' ')}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <EyeOff
              className={[
                'absolute h-[18px] w-[18px] transition-[opacity,scale] duration-360 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                visible
                  ? 'scale-100 opacity-100'
                  : 'scale-[0.9] opacity-0',
              ].join(' ')}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </button>
      </div>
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
