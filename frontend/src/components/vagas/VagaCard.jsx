import { Link } from 'react-router-dom'
import { Bookmark, Calendar, MapPin } from 'lucide-react'
import { Button, buttonClasses } from '../ui/Button'
import { MatchBadge } from '../ui/MatchBadge'
import { StatusBadge } from '../ui/StatusBadge'
import { formatPrazo, TIPO_LABEL } from '../../lib/format'

/** Card de vaga na vitrine do aluno. */
export function VagaCard({ vaga, candidaturaStatus, saved, onToggleSave, onApply }) {
  const empresaNome = vaga.nome_fantasia || vaga.nome_empresa || 'Empresa'
  const modalidade = TIPO_LABEL[vaga.tipo] || vaga.tipo
  const bolsa = vaga.bolsa?.trim() || 'A combinar'
  const prazo = formatPrazo(vaga.prazo_inscricao)

  return (
    <article className="flex flex-col justify-between rounded-2xl bg-surface p-6 shadow-card transition-[box-shadow,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-card-elevated motion-reduce:transition-none">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
              <Link
                to={`/vagas/${vaga.id}`}
                className="transition-colors duration-250 hover:text-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {vaga.titulo}
              </Link>
            </h2>

            {vaga.empresa_id ? (
              <Link
                to={`/empresas/${vaga.empresa_id}`}
                className="group/company relative mt-1 inline-block text-[15px] font-medium leading-[1.4] text-ink-muted transition-colors duration-300 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {empresaNome}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/company:scale-x-100 motion-reduce:transition-none"
                />
              </Link>
            ) : (
              <p className="mt-1 text-[15px] font-medium leading-[1.4] text-ink-muted">{empresaNome}</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(vaga.id)}
            aria-pressed={saved}
            aria-label={saved ? 'Remover vaga dos salvos' : 'Salvar vaga'}
            className={[
              '-mr-1 -mt-1 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full',
              'transition-[color,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 active:scale-95',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none',
              saved ? 'text-ink' : 'text-ink-subtle hover:text-ink',
            ].join(' ')}
          >
            <Bookmark
              className="h-[18px] w-[18px]"
              strokeWidth={1.75}
              fill={saved ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="mt-4 space-y-2 text-[15px] leading-[1.5] text-ink-muted">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-medium text-ink">{modalidade}</span>
            <span aria-hidden="true" className="text-ink-subtle">·</span>
            <span className="tabular-nums">{bolsa}</span>
          </p>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-[1.5] text-ink-subtle">
            {vaga.localizacao && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                {vaga.localizacao}
              </span>
            )}
            {vaga.localizacao && prazo && <span aria-hidden="true">·</span>}
            {prazo && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                Inscrições até {prazo}
              </span>
            )}
          </p>
        </div>

        {vaga.match?.total > 0 && (
          <div className="mt-4">
            <MatchBadge compativeis={vaga.match.compativeis} total={vaga.match.total} />
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/vagas/${vaga.id}`}
          className={buttonClasses({ variant: 'secondary', size: 'sm' })}
        >
          Ver detalhes
        </Link>

        {candidaturaStatus ? (
          <StatusBadge status={candidaturaStatus} />
        ) : vaga.status && vaga.status !== 'ativa' ? (
          <StatusBadge status={vaga.status} />
        ) : (
          <Button size="sm" onClick={() => onApply(vaga)}>
            Candidatar-se
          </Button>
        )}
      </div>
    </article>
  )
}
