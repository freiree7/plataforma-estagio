/** Painel flutuante que cresce a partir do gatilho (scale 0.95 + opacity). Fica montado para animar a saída. */
export function PopoverPanel({
  open,
  align = 'left',
  className = '',
  children,
  ...props
}) {
  return (
    <div
      inert={!open}
      className={[
        'absolute top-full z-40 mt-2 rounded-xl bg-surface shadow-card-elevated',
        'transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
        open ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  )
}
