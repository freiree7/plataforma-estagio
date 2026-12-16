import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Briefcase,
  Calendar,
  MapPin,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useSavedVagas } from '../hooks/useSavedVagas'
import { api } from '../services/api'
import { formatDate, formatPrazo, getInitials, TIPO_LABEL } from '../lib/format'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { MatchBadge } from '../components/ui/MatchBadge'
import { SkillChip } from '../components/ui/SkillChip'
import { StatusBadge } from '../components/ui/StatusBadge'
import { ApplyJobModal } from '../components/vagas/ApplyJobModal'

function sortSkillsByMatch(skills, studentSkillIds) {
  return [...skills].sort((a, b) => {
    const aMatched = studentSkillIds.has(Number(a.id)) ? 1 : 0
    const bMatched = studentSkillIds.has(Number(b.id)) ? 1 : 0
    if (bMatched !== aMatched) return bMatched - aMatched
    return String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')
  })
}

function splitParagraphs(text) {
  return String(text || '')
    .trim()
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
}

function DetalheVagaSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando detalhes da vaga">
      <div className="h-5 w-36 animate-pulse rounded-md bg-canvas-subtle" />

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <div className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
            <div className="h-8 w-3/4 animate-pulse rounded-lg bg-canvas-subtle" />
            <div className="mt-3 h-5 w-44 animate-pulse rounded-md bg-canvas-subtle" />
            <div className="mt-5 space-y-2.5">
              <div className="h-4 w-56 animate-pulse rounded bg-canvas-subtle" />
              <div className="h-4 w-72 max-w-full animate-pulse rounded bg-canvas-subtle" />
            </div>
          </div>

          <div className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
            <div className="h-6 w-40 animate-pulse rounded-md bg-canvas-subtle" />
            <div className="mt-5 space-y-3">
              <div className="h-4 w-full animate-pulse rounded bg-canvas-subtle" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-canvas-subtle" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-canvas-subtle" />
            </div>
          </div>

          <div className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
            <div className="h-6 w-48 animate-pulse rounded-md bg-canvas-subtle" />
            <div className="mt-5 flex flex-wrap gap-2.5">
              <div className="h-9 w-24 animate-pulse rounded-full bg-canvas-subtle" />
              <div className="h-9 w-28 animate-pulse rounded-full bg-canvas-subtle" />
              <div className="h-9 w-20 animate-pulse rounded-full bg-canvas-subtle" />
              <div className="h-9 w-32 animate-pulse rounded-full bg-canvas-subtle" />
            </div>
          </div>
        </div>

        <aside className="rounded-2xl bg-surface p-6 shadow-card">
          <div className="h-6 w-44 animate-pulse rounded-full bg-canvas-subtle" />
          <div className="mt-4 h-3 w-full animate-pulse rounded-full bg-canvas-subtle" />
          <div className="mt-6 space-y-3">
            <div className="h-11 w-full animate-pulse rounded-[10px] bg-canvas-subtle" />
            <div className="h-11 w-full animate-pulse rounded-[10px] bg-canvas-subtle" />
          </div>
          <div className="mt-6 h-24 w-full animate-pulse rounded-xl bg-canvas-subtle" />
        </aside>
      </div>
    </div>
  )
}

export function DetalheVagaPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { isSaved, toggleSave } = useSavedVagas(user?.id)

  const [vaga, setVaga] = useState(null)
  const [studentSkills, setStudentSkills] = useState([])
  const [candidaturaAtual, setCandidaturaAtual] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [erro, setErro] = useState('')
  const [applyOpen, setApplyOpen] = useState(false)
  const [barReady, setBarReady] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setNotFound(false)
    setErro('')
    setBarReady(false)
    try {
      const [vagaData, minhasHabilidades, candidaturas] = await Promise.all([
        api.get(`/api/vagas/${id}`),
        api.get('/api/perfil/habilidades'),
        api.get('/api/candidaturas/minhas'),
      ])

      setVaga(vagaData)
      setStudentSkills(Array.isArray(minhasHabilidades) ? minhasHabilidades : [])
      const encontrada = Array.isArray(candidaturas)
        ? candidaturas.find((item) => Number(item.vaga_id) === Number(vagaData?.id))
        : null
      setCandidaturaAtual(encontrada || null)
    } catch (err) {
      if (err.status === 404 || err.status === 400) {
        setNotFound(true)
      } else {
        setErro(err.message || 'Não foi possível carregar os detalhes da vaga.')
      }
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (!vaga || loading) return undefined
    const frame = requestAnimationFrame(() => setBarReady(true))
    return () => cancelAnimationFrame(frame)
  }, [vaga, loading])

  const studentSkillIds = useMemo(
    () => new Set(studentSkills.map((item) => Number(item.id))),
    [studentSkills],
  )

  const obrigatorias = useMemo(() => {
    const list = (vaga?.habilidades || []).filter((item) => item.nivel === 'obrigatorio')
    return sortSkillsByMatch(list, studentSkillIds)
  }, [vaga, studentSkillIds])

  const diferenciaisSkills = useMemo(() => {
    const list = (vaga?.habilidades || []).filter((item) => item.nivel === 'diferencial')
    return sortSkillsByMatch(list, studentSkillIds)
  }, [vaga, studentSkillIds])

  const match = useMemo(() => {
    const total = obrigatorias.length
    const compativeis = obrigatorias.filter((item) => studentSkillIds.has(Number(item.id))).length
    return { total, compativeis }
  }, [obrigatorias, studentSkillIds])

  const compativeisDiferenciais = useMemo(
    () => diferenciaisSkills.filter((item) => studentSkillIds.has(Number(item.id))).length,
    [diferenciaisSkills, studentSkillIds],
  )

  const matchPercent = match.total > 0 ? Math.round((match.compativeis / match.total) * 100) : 0
  const barToneClass =
    matchPercent === 100 ? 'bg-success' : match.compativeis > 0 ? 'bg-warning' : 'bg-danger'

  function handleBack() {
    if (window.history.state?.idx > 0) {
      navigate(-1)
      return
    }
    navigate('/home/aluno')
  }

  function handleApplySuccess(vagaId, status) {
    setCandidaturaAtual({
      vaga_id: Number(vagaId),
      status,
      criado_em: new Date().toISOString(),
    })
  }

  if (loading) {
    return <DetalheVagaSkeleton />
  }

  if (notFound) {
    return (
      <div className="page-enter">
        <EmptyState
          icon={Briefcase}
          title="Vaga não encontrada"
          description="Esta oportunidade pode ter sido removida ou o endereço informado é inválido."
          actionLabel="Voltar para vagas"
          onAction={() => navigate('/home/aluno')}
        />
      </div>
    )
  }

  if (erro || !vaga) {
    return (
      <div className="page-enter">
        <EmptyState
          icon={AlertCircle}
          title="Não foi possível carregar a vaga"
          description={erro || 'Ocorreu um erro inesperado ao buscar esta oportunidade.'}
          actionLabel="Tentar novamente"
          onAction={loadData}
        />
      </div>
    )
  }

  const empresaNome = vaga.nome_fantasia || vaga.nome_empresa || 'Empresa'
  const modalidade = TIPO_LABEL[vaga.tipo] || vaga.tipo || 'Modalidade não informada'
  const bolsa = vaga.bolsa?.trim() || 'A combinar'
  const prazo = formatPrazo(vaga.prazo_inscricao)
  const saved = isSaved(vaga.id)
  const descricaoParagrafos = splitParagraphs(vaga.descricao)
  const diferenciaisParagrafos = splitParagraphs(vaga.diferenciais)
  const candidaturaData = formatDate(candidaturaAtual?.criado_em)
  const aceitaCandidatura = !vaga.status || vaga.status === 'ativa'

  return (
    <div className="page-enter">
      <button
        type="button"
        onClick={handleBack}
        className="group inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-muted transition-colors duration-300 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <ArrowLeft
          className="h-4 w-4 shrink-0 transition-[translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-0.5 motion-reduce:transition-none"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="relative">
          Voltar para vagas
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
          />
        </span>
      </button>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
            {vaga.status && vaga.status !== 'ativa' && (
              <div className="mb-3">
                <StatusBadge status={vaga.status} />
              </div>
            )}

            <h1 className="text-[26px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink sm:text-[32px]">
              {vaga.titulo}
            </h1>

            <div className="mt-2">
              {vaga.empresa_id ? (
                <Link
                  to={`/empresas/${vaga.empresa_id}`}
                  className="group relative inline-block text-base font-medium leading-[1.4] text-ink-muted transition-colors duration-300 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {empresaNome}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                  />
                </Link>
              ) : (
                <p className="text-base font-medium leading-[1.4] text-ink-muted">{empresaNome}</p>
              )}
            </div>

            <div className="mt-5 space-y-2 text-[15px] leading-[1.5] text-ink-muted">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-medium text-ink">{modalidade}</span>
                <span aria-hidden="true" className="text-ink-subtle">
                  ·
                </span>
                <span className="tabular-nums">{bolsa}</span>
              </p>

              {(vaga.localizacao || prazo) && (
                <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm leading-[1.5] text-ink-subtle">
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
              )}
            </div>
          </section>

          <section className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
            <h2 className="text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
              Descrição da vaga
            </h2>
            <div className="mt-4 space-y-4">
              {descricaoParagrafos.length > 0 ? (
                descricaoParagrafos.map((paragrafo, index) => (
                  <p
                    key={index}
                    className="whitespace-pre-line text-[15px] leading-[1.65] text-ink-muted"
                  >
                    {paragrafo}
                  </p>
                ))
              ) : (
                <p className="text-[15px] leading-[1.65] text-ink-subtle">
                  Nenhuma descrição detalhada foi informada para esta oportunidade.
                </p>
              )}
            </div>
          </section>

          {diferenciaisParagrafos.length > 0 && (
            <section className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
              <h2 className="text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                Diferenciais
              </h2>
              <div className="mt-4 space-y-4">
                {diferenciaisParagrafos.map((paragrafo, index) => (
                  <p
                    key={index}
                    className="whitespace-pre-line text-[15px] leading-[1.65] text-ink-muted"
                  >
                    {paragrafo}
                  </p>
                ))}
              </div>
            </section>
          )}

          {obrigatorias.length > 0 && (
            <section className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                  Habilidades obrigatórias
                </h2>
                <span className="text-sm font-medium tabular-nums leading-[1.4] text-ink-muted">
                  {match.compativeis} de {match.total} no seu perfil
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                {obrigatorias.map((skill) => (
                  <SkillChip
                    key={skill.id}
                    size="md"
                    label={skill.nome}
                    category={skill.categoria}
                    matched={studentSkillIds.has(Number(skill.id))}
                  />
                ))}
              </div>
            </section>
          )}

          {diferenciaisSkills.length > 0 && (
            <section className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                  Habilidades diferenciais
                </h2>
                {compativeisDiferenciais > 0 && (
                  <span className="text-sm font-medium tabular-nums leading-[1.4] text-ink-muted">
                    {compativeisDiferenciais} de {diferenciaisSkills.length} no seu perfil
                  </span>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                {diferenciaisSkills.map((skill) => (
                  <SkillChip
                    key={skill.id}
                    size="md"
                    label={skill.nome}
                    category={skill.categoria}
                    matched={studentSkillIds.has(Number(skill.id))}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-8">
          <div className="rounded-2xl bg-surface p-6 shadow-card">
            {match.total > 0 && (
              <div>
                <MatchBadge compativeis={match.compativeis} total={match.total} />

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs leading-[1.4]">
                    <span className="font-medium text-ink-muted">Compatibilidade</span>
                    <span className="font-semibold tabular-nums text-ink">{matchPercent}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas-subtle">
                    <div
                      style={{ scale: `${barReady ? matchPercent / 100 : 0} 1` }}
                      className={[
                        'h-full w-full origin-left rounded-full transition-[scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                        barToneClass,
                      ].join(' ')}
                    />
                  </div>
                </div>

                {studentSkillIds.size === 0 && (
                  <p className="mt-3 text-xs leading-[1.5] text-ink-subtle">
                    <Link
                      to="/perfil/aluno"
                      className="font-medium text-ink underline decoration-ink/30 underline-offset-2 transition-colors hover:decoration-ink"
                    >
                      Adicione habilidades ao seu perfil
                    </Link>{' '}
                    para comparar sua aderência.
                  </p>
                )}
              </div>
            )}

            <div className={match.total > 0 ? 'mt-6 space-y-3' : 'space-y-3'}>
              {candidaturaAtual ? (
                <div className="space-y-2.5 rounded-xl bg-canvas-subtle p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-ink-muted">Sua candidatura</span>
                    <StatusBadge status={candidaturaAtual.status} />
                  </div>
                  {candidaturaData && (
                    <p className="text-xs tabular-nums leading-[1.4] text-ink-subtle">
                      Enviada em {candidaturaData}
                    </p>
                  )}
                  <Link
                    to="/minhas-candidaturas"
                    className="group inline-flex items-center gap-1.5 pt-0.5 text-xs font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span className="relative">
                      Ver minhas candidaturas
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                      />
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 transition-[translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 motion-reduce:transition-none"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              ) : !aceitaCandidatura ? (
                <p className="rounded-xl bg-canvas-subtle p-4 text-sm leading-[1.5] text-ink-muted">
                  Esta vaga não está mais recebendo candidaturas.
                </p>
              ) : (
                <Button fullWidth onClick={() => setApplyOpen(true)}>
                  Candidatar-se
                </Button>
              )}

              <Button
                variant="secondary"
                fullWidth
                aria-pressed={saved}
                onClick={() => toggleSave(vaga.id)}
              >
                <Bookmark
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  fill={saved ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>{saved ? 'Vaga salva' : 'Salvar vaga'}</span>
              </Button>
            </div>

            <div className="mt-6 rounded-xl bg-canvas-subtle/75 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold tracking-tight text-white">
                  {getInitials(empresaNome)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold leading-[1.35] text-ink">
                    {empresaNome}
                  </p>
                  {vaga.localizacao && (
                    <p className="truncate text-xs leading-[1.4] text-ink-muted">
                      {vaga.localizacao}
                    </p>
                  )}
                </div>
              </div>

              {vaga.empresa_id && (
                <Link
                  to={`/empresas/${vaga.empresa_id}`}
                  className="group mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <span className="relative">
                    Ver perfil da empresa
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                    />
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 transition-[translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 motion-reduce:transition-none"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              )}
            </div>
          </div>
        </aside>
      </div>

      <ApplyJobModal
        vaga={vaga ? { ...vaga, match } : null}
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        onSuccess={handleApplySuccess}
      />
    </div>
  )
}
