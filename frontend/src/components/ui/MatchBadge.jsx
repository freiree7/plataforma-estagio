/** Compatibilidade entre as habilidades do aluno e as obrigatórias da vaga. */
export function MatchBadge({ compativeis, total, className = '' }) {
  if (!total) return null

  const tone =
    compativeis === total
      ? 'bg-success-bg text-success'
      : compativeis > 0
        ? 'bg-warning-bg text-warning'
        : 'bg-danger-bg text-danger'

  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium leading-[1.4]',
        tone,
        className,
      ].join(' ')}
    >
      {compativeis}/{total} habilidades compatíveis
    </span>
  )
}
