const TONES = {
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  danger: 'bg-danger-bg text-danger',
  neutral: 'bg-neutral-bg text-neutral',
}

const CANDIDATURA = {
  pendente: { label: 'Em análise', tone: 'warning' },
  aprovado: { label: 'Aprovado', tone: 'success' },
  rejeitado: { label: 'Rejeitado', tone: 'danger' },
}

/** Status de candidatura: pendente, aprovado ou rejeitado. */
export function StatusBadge({ status, className = '' }) {
  const config = CANDIDATURA[status] || CANDIDATURA.pendente

  return (
    <span
      className={[
        'inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium leading-[1.4]',
        TONES[config.tone],
        className,
      ].join(' ')}
    >
      {config.label}
    </span>
  )
}
