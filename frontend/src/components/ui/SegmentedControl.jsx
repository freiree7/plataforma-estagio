export function SegmentedControl({
  name,
  label,
  options,
  value,
  onChange,
  error,
  className = '',
}) {
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )

  return (
    <div className={className}>
      {label && (
        <span
          id={`${name}-label`}
          className="mb-1.5 block text-sm font-semibold leading-[1.4] tracking-[-0.005em] text-ink"
        >
          {label}
        </span>
      )}
      <div
        role="radiogroup"
        aria-labelledby={label ? `${name}-label` : undefined}
        className="relative grid grid-cols-2 gap-1 rounded-[11px] border border-ink/10 bg-canvas-subtle p-1"
      >
        <span
          aria-hidden="true"
          style={{
            transform: `translateX(calc(${activeIndex * 100}% + ${activeIndex * 4}px))`,
          }}
          className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-6px)] rounded-[8px] bg-ink shadow-[0_3px_10px_-1px_rgb(28_25_23/0.26),0_1px_3px_rgb(28_25_23/0.16)] transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        />
        {options.map((option) => {
          const active = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={[
                'relative z-10 min-h-9 cursor-pointer rounded-[8px] px-3 py-2 text-sm font-medium leading-[1.4]',
                'transition-[color,box-shadow,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
                active
                  ? 'text-white'
                  : 'text-ink-muted hover:scale-[1.03] hover:text-ink hover:shadow-[0_4px_12px_-4px_rgb(28_25_23/0.20)] active:scale-[0.98]',
              ].join(' ')}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs leading-[1.4] text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
