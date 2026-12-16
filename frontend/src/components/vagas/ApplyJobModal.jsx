import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Loader2, MessageSquareText } from 'lucide-react'
import { api } from '../../services/api'
import { TIPO_LABEL } from '../../lib/format'
import { Button, buttonClasses } from '../ui/Button'
import { MatchBadge } from '../ui/MatchBadge'
import { Modal } from '../ui/Modal'
import { StatusBadge } from '../ui/StatusBadge'

const MAX_LENGTH = 2000
const MIN_SUBMIT_MS = 700

/** Modal de candidatura rápida com transição de envio e confirmação. */
export function ApplyJobModal({ vaga, open, onClose, onSuccess }) {
  const [displayVaga, setDisplayVaga] = useState(vaga)
  const [stage, setStage] = useState('form')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const [alreadyApplied, setAlreadyApplied] = useState(false)
  const [sentWithMessage, setSentWithMessage] = useState(false)

  const textareaId = useId()
  const mountedRef = useRef(true)
  const continueBtnRef = useRef(null)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (vaga) {
      setDisplayVaga(vaga)
    }
  }, [vaga])

  useEffect(() => {
    if (open) {
      setStage('form')
      setMensagem('')
      setErro('')
      setAlreadyApplied(false)
      setSentWithMessage(false)
    }
  }, [open, vaga?.id])

  useEffect(() => {
    if (!open || stage !== 'success') return undefined
    const frame = requestAnimationFrame(() => {
      continueBtnRef.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [open, stage])

  const activeVaga = vaga || displayVaga

  async function handleSubmit(event) {
    event.preventDefault()
    if (!activeVaga || stage === 'submitting') return

    const trimmed = mensagem.trim()
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const delayMs = prefersReducedMotion ? 0 : MIN_SUBMIT_MS

    setErro('')
    setStage('submitting')

    const [requestResult] = await Promise.allSettled([
      api.post('/api/candidaturas', {
        vagaId: activeVaga.id,
        mensagem: trimmed,
      }),
      new Promise((resolve) => setTimeout(resolve, delayMs)),
    ])

    if (!mountedRef.current) return

    if (requestResult.status === 'fulfilled') {
      setSentWithMessage(Boolean(trimmed))
      setAlreadyApplied(false)
      onSuccess(activeVaga.id, 'pendente')
      setStage('success')
      return
    }

    const err = requestResult.reason
    if (err?.status === 409) {
      setAlreadyApplied(true)
      setSentWithMessage(false)
      onSuccess(activeVaga.id, 'pendente')
      setStage('success')
      return
    }

    setErro(err?.message || 'Não foi possível enviar sua candidatura. Tente novamente.')
    setStage('form')
  }

  const empresaNome = activeVaga
    ? activeVaga.nome_fantasia || activeVaga.nome_empresa || 'Empresa'
    : ''
  const modalidade = activeVaga ? TIPO_LABEL[activeVaga.tipo] || activeVaga.tipo || '' : ''
  const description = activeVaga
    ? [empresaNome, modalidade].filter(Boolean).join(' · ')
    : ''

  const modalTitle =
    stage === 'success'
      ? alreadyApplied
        ? 'Candidatura já registrada'
        : 'Candidatura enviada'
      : stage === 'submitting'
        ? 'Enviando candidatura'
        : activeVaga?.titulo || 'Candidatar-se à vaga'

  return (
    <Modal
      open={open}
      onClose={stage === 'submitting' ? () => {} : onClose}
      hideHeader={stage !== 'form'}
      dismissible={stage !== 'submitting'}
      title={modalTitle}
      description={stage === 'form' ? description : undefined}
    >
      {activeVaga && stage === 'form' && (
        <form onSubmit={handleSubmit} noValidate>
          {activeVaga.match?.total > 0 && (
            <div className="mb-4">
              <MatchBadge
                compativeis={activeVaga.match.compativeis}
                total={activeVaga.match.total}
              />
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
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">Enviar candidatura</Button>
          </div>
        </form>
      )}

      {activeVaga && stage === 'submitting' && (
        <div
          role="status"
          aria-live="polite"
          className="apply-stage-in flex flex-col items-center py-8 text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-canvas-subtle text-ink">
            <Loader2 className="h-6 w-6 animate-spin" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h3 className="mt-5 text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
            Enviando candidatura...
          </h3>
          <p className="mt-2 max-w-xs text-sm leading-[1.55] text-ink-muted">
            Compartilhando seu perfil e suas habilidades com {empresaNome}.
          </p>
        </div>
      )}

      {activeVaga && stage === 'success' && (
        <div
          role="status"
          aria-live="polite"
          className="apply-stage-in flex flex-col items-center py-4 text-center"
        >
          <div className="relative flex h-14 w-14 items-center justify-center">
            <span
              aria-hidden="true"
              className="apply-ring-expand pointer-events-none absolute inset-0 rounded-full border border-success/35"
            />
            <span className="apply-check-pop flex h-14 w-14 items-center justify-center rounded-full border border-success/20 bg-success-bg text-success">
              <Check className="h-6 w-6" strokeWidth={2.25} aria-hidden="true" />
            </span>
          </div>

          <h3
            style={{ animationDelay: '80ms' }}
            className="apply-stagger-in mt-5 text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink"
          >
            {alreadyApplied ? 'Candidatura já registrada' : 'Candidatura enviada'}
          </h3>

          <p
            style={{ animationDelay: '150ms' }}
            className="apply-stagger-in mt-2 max-w-sm text-sm leading-[1.6] text-ink-muted"
          >
            {alreadyApplied
              ? `Você já havia se candidatado a esta oportunidade em ${empresaNome}. Acompanhe o andamento em Minhas candidaturas.`
              : `Seu perfil e suas habilidades foram enviados para ${empresaNome}. Agora é só aguardar o retorno do recrutador.`}
          </p>

          <div
            style={{ animationDelay: '220ms' }}
            className="apply-stagger-in mt-6 w-full rounded-xl bg-canvas-subtle p-4 text-left"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold leading-[1.35] text-ink">
                  {activeVaga.titulo}
                </p>
                {description && (
                  <p className="mt-1 truncate text-xs leading-[1.45] text-ink-muted">
                    {description}
                  </p>
                )}
              </div>
              <StatusBadge status="pendente" className="shrink-0" />
            </div>

            {sentWithMessage && (
              <p className="mt-3 flex items-center gap-1.5 text-xs leading-[1.4] text-ink-subtle">
                <MessageSquareText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Sua mensagem foi enviada junto com o perfil.</span>
              </p>
            )}
          </div>

          <div
            style={{ animationDelay: '280ms' }}
            className="apply-stagger-in mt-6 flex w-full flex-col-reverse gap-2.5 sm:flex-row sm:justify-end"
          >
            <Link
              to="/minhas-candidaturas"
              onClick={onClose}
              className={buttonClasses({ variant: 'secondary', size: 'md' })}
            >
              <span>Ver minhas candidaturas</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Button ref={continueBtnRef} onClick={onClose}>
              Continuar navegando
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
