import { useEffect, useId, useState } from 'react'
import { api } from '../../services/api'
import { TIPO_LABEL } from '../../lib/format'
import { Button } from '../ui/Button'
import { MatchBadge } from '../ui/MatchBadge'
import { Modal } from '../ui/Modal'

const MAX_LENGTH = 2000

/** Modal de candidatura rápida a uma vaga de estágio. */
export function ApplyJobModal({ vaga, open, onClose, onSuccess }) {
  const [mensagem, setMensagem] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [erro, setErro] = useState('')
  const textareaId = useId()

  useEffect(() => {
    if (open) {
      setMensagem('')
      setErro('')
      setSubmitting(false)
    }
  }, [open, vaga?.id])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!vaga || submitting) return

    setErro('')
    setSubmitting(true)
    try {
      await api.post('/api/candidaturas', {
        vagaId: vaga.id,
        mensagem: mensagem.trim(),
      })
      onSuccess(vaga.id, 'pendente')
      onClose()
    } catch (err) {
      if (err.status === 409) {
        onSuccess(vaga.id, 'pendente')
        onClose()
        return
      }
      setErro(err.message || 'Não foi possível enviar sua candidatura. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const empresaNome = vaga ? vaga.nome_fantasia || vaga.nome_empresa || 'Empresa' : ''
  const modalidade = vaga ? TIPO_LABEL[vaga.tipo] || vaga.tipo : ''
  const description = vaga ? `${empresaNome} · ${modalidade}` : ''

  return (
    <Modal
      open={open}
      onClose={submitting ? () => {} : onClose}
      title={vaga?.titulo || 'Candidatar-se à vaga'}
      description={description}
    >
      {vaga && (
        <form onSubmit={handleSubmit} noValidate>
          {vaga.match?.total > 0 && (
            <div className="mb-4">
              <MatchBadge compativeis={vaga.match.compativeis} total={vaga.match.total} />
            </div>
          )}

          <p className="rounded-xl bg-canvas-subtle px-4 py-3 text-xs leading-[1.5] text-ink-muted">
            Seu perfil acadêmico e suas habilidades cadastradas serão enviados automaticamente para
            a empresa.
          </p>

          <div className="mt-5">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor={textareaId}
                className="text-sm font-semibold leading-[1.4] text-ink"
              >
                Mensagem para a empresa
              </label>
              <span className="text-xs leading-[1.4] text-ink-subtle">Opcional</span>
            </div>

            <textarea
              id={textareaId}
              rows={4}
              maxLength={MAX_LENGTH}
              value={mensagem}
              onChange={(event) => setMensagem(event.target.value)}
              placeholder="Conte brevemente seu interesse na vaga ou um projeto relevante."
              className="mt-2 block w-full resize-y rounded-[10px] border border-border bg-surface px-3.5 py-2.5 text-sm leading-[1.5] text-ink placeholder:text-ink-subtle transition-[border-color,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-ink/35 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 motion-reduce:transition-none"
            />

            <div className="mt-1.5 flex items-center justify-between gap-3">
              <p
                role="alert"
                aria-live="polite"
                className={[
                  'min-h-[18px] text-xs font-medium leading-[1.5] text-danger transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                  erro ? 'translate-y-0 opacity-100' : '-translate-y-0.5 opacity-0',
                ].join(' ')}
              >
                {erro}
              </p>
              <span className="shrink-0 text-xs tabular-nums leading-[1.5] text-ink-subtle">
                {mensagem.length} / {MAX_LENGTH}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={submitting}>
              Enviar candidatura
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
