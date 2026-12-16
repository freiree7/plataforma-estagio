const TONES = {
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  danger: 'bg-danger-bg text-danger',
  neutral: 'bg-neutral-bg text-neutral',
}

const STATUS_CONFIG = {
  pendente: { label: 'Em análise', tone: 'warning' },
  aprovado: { label: 'Aprovado', tone: 'success' },
  rejeitado: { label: 'Rejeitado', tone: 'danger' },
  ativa: { label: 'Ativa', tone: 'success' },
  encerrada: { label: 'Encerrada', tone: 'neutral' },
  rascunho: { label: 'Rascunho', tone: 'warning' },
}

/** Status de candidatura (pendente/aprovado/rejeitado) ou de vaga (ativa/encerrada/rascunho). */
export function StatusBadge({ status, className = '' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pendente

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
