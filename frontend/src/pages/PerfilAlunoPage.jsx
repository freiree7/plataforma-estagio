import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Pencil,
  Phone,
  Sparkles,
} from 'lucide-react'
import { AppShell } from '../layouts/AppShell'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../services/api'
import {
  formatLinkLabel,
  formatTelefone,
  getInitials,
  normalizeExternalUrl,
} from '../lib/format'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { InputField } from '../components/ui/InputField'
import { SkillChip } from '../components/ui/SkillChip'

const BIO_MAX_LENGTH = 1000

const EMPTY_FORM = {
  nome: '',
  email: '',
  telefone: '',
  instituicao: '',
  curso: '',
  semestre: '',
  bio: '',
  github: '',
  linkedin: '',
}

function profileToForm(perfil) {
  return {
    nome: perfil?.nome || '',
    email: perfil?.email || '',
    telefone: formatTelefone(perfil?.telefone || ''),
    instituicao: perfil?.instituicao || '',
    curso: perfil?.curso || '',
    semestre: perfil?.semestre || '',
    bio: perfil?.bio || '',
    github: perfil?.github || '',
    linkedin: perfil?.linkedin || '',
  }
}

function groupByCategory(skills = []) {
  const groups = new Map()
  for (const item of skills) {
    const category = item.categoria || 'Outras'
    if (!groups.has(category)) groups.set(category, [])
    groups.get(category).push(item)
  }
  return [...groups.entries()]
}

function PerfilSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando perfil" className="space-y-6">
      <div className="flex flex-col justify-between gap-6 rounded-2xl bg-surface p-6 shadow-card sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-5">
          <div className="h-16 w-16 shrink-0 animate-pulse rounded-full bg-canvas-subtle sm:h-20 sm:w-20" />
          <div className="space-y-2.5">
            <div className="h-7 w-48 animate-pulse rounded-lg bg-canvas-subtle" />
            <div className="h-4 w-64 max-w-full animate-pulse rounded-md bg-canvas-subtle" />
          </div>
        </div>
        <div className="h-11 w-36 animate-pulse rounded-[10px] bg-canvas-subtle" />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
            <div className="h-5 w-28 animate-pulse rounded-md bg-canvas-subtle" />
            <div className="mt-4 space-y-2.5">
              <div className="h-4 w-full animate-pulse rounded-md bg-canvas-subtle" />
              <div className="h-4 w-5/6 animate-pulse rounded-md bg-canvas-subtle" />
              <div className="h-4 w-2/3 animate-pulse rounded-md bg-canvas-subtle" />
            </div>
          </div>

          <div className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
            <div className="h-5 w-32 animate-pulse rounded-md bg-canvas-subtle" />
            <div className="mt-5 flex flex-wrap gap-2">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="h-7 w-20 animate-pulse rounded-full bg-canvas-subtle"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl bg-surface p-6 shadow-card">
            <div className="h-5 w-40 animate-pulse rounded-md bg-canvas-subtle" />
            <div className="mt-5 space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-1.5">
                  <div className="h-3 w-24 animate-pulse rounded bg-canvas-subtle" />
                  <div className="h-4 w-44 animate-pulse rounded bg-canvas-subtle" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-surface p-6 shadow-card">
            <div className="h-5 w-32 animate-pulse rounded-md bg-canvas-subtle" />
            <div className="mt-5 space-y-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-1.5">
                  <div className="h-3 w-20 animate-pulse rounded bg-canvas-subtle" />
                  <div className="h-4 w-48 animate-pulse rounded bg-canvas-subtle" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value, href }) {
  const safeHref = href ? normalizeExternalUrl(href) : null

  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-canvas-subtle text-ink-muted">
        <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium leading-[1.4] text-ink-subtle">{label}</p>
        {safeHref ? (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative mt-0.5 inline-flex max-w-full items-center gap-1.5 text-sm font-medium leading-[1.45] text-ink transition-colors duration-300 hover:text-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <span className="truncate">{formatLinkLabel(value)}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-subtle" strokeWidth={1.6} aria-hidden="true" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
            />
          </a>
        ) : value ? (
          <p className="mt-0.5 break-words text-sm leading-[1.45] text-ink">{value}</p>
        ) : (
          <p className="mt-0.5 text-sm leading-[1.45] text-ink-subtle">Não informado</p>
        )}
      </div>
    </div>
  )
}

export function PerfilAlunoPage() {
  const { refreshUser } = useAuth()
  const bioId = useId()
  const formId = useId()

  const [perfil, setPerfil] = useState(null)
  const [userSkills, setUserSkills] = useState([])
  const [catalogByCategory, setCatalogByCategory] = useState([])

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [selectedSkillIds, setSelectedSkillIds] = useState(() => new Set())
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const [perfilData, minhasHabilidades, catalogo] = await Promise.all([
        api.get('/api/usuarios/perfil'),
        api.get('/api/perfil/habilidades'),
        api.get('/api/habilidades'),
      ])

      const habilidadesLista = Array.isArray(minhasHabilidades) ? minhasHabilidades : []
      setPerfil(perfilData)
      setUserSkills(habilidadesLista)
      setCatalogByCategory(Object.entries(catalogo || {}))
      setForm(profileToForm(perfilData))
      setSelectedSkillIds(new Set(habilidadesLista.map((item) => item.id)))
    } catch (err) {
      setLoadError(err.message || 'Não foi possível carregar os dados do seu perfil.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const groupedUserSkills = useMemo(() => groupByCategory(userSkills), [userSkills])

  const academicSummary = useMemo(() => {
    if (!perfil) return ''
    return [perfil.curso, perfil.instituicao, perfil.semestre].filter(Boolean).join(' · ')
  }, [perfil])

  function enterEditMode() {
    setForm(profileToForm(perfil))
    setSelectedSkillIds(new Set(userSkills.map((item) => item.id)))
    setFieldErrors({})
    setFeedback(null)
    setEditing(true)
  }

  function cancelEdit() {
    setForm(profileToForm(perfil))
    setSelectedSkillIds(new Set(userSkills.map((item) => item.id)))
    setFieldErrors({})
    setFeedback(null)
    setEditing(false)
  }

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }))
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  function toggleSkill(skillId) {
    setSelectedSkillIds((prev) => {
      const next = new Set(prev)
      if (next.has(skillId)) {
        next.delete(skillId)
      } else {
        next.add(skillId)
      }
      return next
    })
  }

  function validateForm(current) {
    const errors = {}
    const nome = current.nome.trim()
    const email = current.email.trim()

    if (!nome) {
      errors.nome = 'Informe seu nome completo.'
    } else if (nome.length < 3) {
      errors.nome = 'O nome deve ter pelo menos 3 caracteres.'
    } else if (!/^[A-Za-zÀ-ÿ\s]+$/.test(nome)) {
      errors.nome = 'O nome não deve conter números ou símbolos.'
    }

    if (!email) {
      errors.email = 'O e-mail é obrigatório.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Informe um e-mail válido.'
    }

    if (current.github.trim() && normalizeExternalUrl(current.github) === null) {
      errors.github = 'Informe um link válido (ex.: github.com/seuusuario).'
    }

    if (current.linkedin.trim() && normalizeExternalUrl(current.linkedin) === null) {
      errors.linkedin = 'Informe um link válido (ex.: linkedin.com/in/seuperfil).'
    }

    return errors
  }

  async function handleSave(event) {
    event.preventDefault()
    if (saving) return

    setFeedback(null)
    const errors = validateForm(form)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setFeedback({ type: 'error', message: 'Revise os campos destacados antes de salvar.' })
      return
    }

    setSaving(true)
    try {
      const normalizedGithub = normalizeExternalUrl(form.github) || ''
      const normalizedLinkedin = normalizeExternalUrl(form.linkedin) || ''

      const payload = {
        nome: form.nome.trim(),
        email: form.email.trim().toLowerCase(),
        telefone: form.telefone.trim(),
        instituicao: form.instituicao.trim(),
        curso: form.curso.trim(),
        semestre: form.semestre.trim(),
        bio: form.bio.trim(),
        github: normalizedGithub,
        linkedin: normalizedLinkedin,
      }

      const [, updatedSkills] = await Promise.all([
        api.patch('/api/usuarios/perfil', payload),
        api.patch('/api/perfil/habilidades', {
          habilidadeIds: [...selectedSkillIds],
        }),
      ])

      const refreshedPerfil = await api.get('/api/usuarios/perfil')
      const nextSkills = Array.isArray(updatedSkills) ? updatedSkills : []

      setPerfil(refreshedPerfil)
      setUserSkills(nextSkills)
      setForm(profileToForm(refreshedPerfil))
      setSelectedSkillIds(new Set(nextSkills.map((item) => item.id)))
      await refreshUser()

      setEditing(false)
      setFeedback({ type: 'success', message: 'Perfil atualizado com sucesso.' })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Não foi possível salvar as alterações. Tente novamente.',
      })
    } finally {
      setSaving(false)
    }
  }

  const activeSkillsCount = editing ? selectedSkillIds.size : userSkills.length
  const skillsCountLabel =
    activeSkillsCount === 1 ? '1 selecionada' : `${activeSkillsCount} selecionadas`

  return (
    <AppShell>
      {loading ? (
        <PerfilSkeleton />
      ) : loadError ? (
        <EmptyState
          icon={AlertCircle}
          title="Não foi possível carregar seu perfil"
          description={loadError}
          actionLabel="Tentar novamente"
          onAction={loadData}
        />
      ) : (
        <div key={editing ? 'edit' : 'view'} className="page-enter space-y-6">
          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={[
                'flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium leading-[1.45]',
                feedback.type === 'error'
                  ? 'border border-danger/20 bg-danger-bg text-danger'
                  : 'border border-success/20 bg-success-bg text-success',
              ].join(' ')}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Cabeçalho de identidade */}
          <header className="flex flex-col justify-between gap-6 rounded-2xl bg-surface p-6 shadow-card sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-center gap-4 sm:gap-5">
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink font-display text-xl font-semibold tracking-tight text-white sm:h-20 sm:w-20 sm:text-2xl"
              >
                {getInitials(editing ? form.nome || perfil.nome : perfil.nome)}
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-[24px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink sm:text-[28px]">
                  {perfil.nome}
                </h1>
                <p className="mt-1.5 text-sm leading-[1.45] text-ink-muted">
                  {academicSummary || 'Adicione sua formação acadêmica ao editar o perfil.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
              {editing ? (
                <>
                  <Button variant="secondary" onClick={cancelEdit} disabled={saving}>
                    Cancelar
                  </Button>
                  <Button type="submit" form={formId} isLoading={saving}>
                    {saving ? 'Salvando...' : 'Salvar alterações'}
                  </Button>
                </>
              ) : (
                <Button onClick={enterEditMode}>
                  <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  Editar perfil
                </Button>
              )}
            </div>
          </header>

          {editing ? (
            <form
              id={formId}
              onSubmit={handleSave}
              noValidate
              className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
            >
              {/* Coluna principal (edição) */}
              <div className="space-y-6 lg:col-span-8">
                <section className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                  <div className="flex items-baseline justify-between gap-3">
                    <label
                      htmlFor={bioId}
                      className="font-display text-lg font-semibold leading-[1.3] tracking-[-0.015em] text-ink"
                    >
                      Sobre mim
                    </label>
                    <span className="text-xs tabular-nums leading-[1.4] text-ink-subtle">
                      {form.bio.length} / {BIO_MAX_LENGTH}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-[1.45] text-ink-subtle">
                    Resuma seus objetivos de estágio, interesses e projetos em andamento.
                  </p>
                  <textarea
                    id={bioId}
                    rows={5}
                    maxLength={BIO_MAX_LENGTH}
                    value={form.bio}
                    onChange={(event) => updateField('bio', event.target.value)}
                    placeholder="Conte sobre sua trajetória acadêmica e o que busca no estágio."
                    className="mt-4 block w-full resize-y rounded-[10px] border border-ink/12 bg-surface px-3.5 py-2.5 text-sm leading-[1.55] text-ink placeholder:text-ink-subtle/80 transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-ink/25 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 motion-reduce:transition-none"
                  />
                </section>

                <section className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                        Habilidades
                      </h2>
                      <p className="mt-1 text-xs leading-[1.45] text-ink-subtle">
                        Selecione suas habilidades para calcular a compatibilidade com as vagas.
                      </p>
                    </div>
                    <span className="text-xs font-medium tabular-nums leading-[1.4] text-ink-muted">
                      {skillsCountLabel}
                    </span>
                  </div>

                  <div className="mt-6 space-y-6">
                    {catalogByCategory.map(([category, items]) => (
                      <div key={category}>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.04em] text-ink-subtle">
                          {category}
                        </h3>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {items.map((skill) => (
                            <SkillChip
                              key={skill.id}
                              interactive
                              label={skill.nome}
                              selected={selectedSkillIds.has(skill.id)}
                              onToggle={() => toggleSkill(skill.id)}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Coluna lateral (edição) */}
              <div className="space-y-6 lg:col-span-4">
                <section className="rounded-2xl bg-surface p-6 shadow-card">
                  <h2 className="text-base font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                    Formação acadêmica
                  </h2>
                  <div className="mt-5 space-y-3">
                    <InputField
                      id="perfil-instituicao"
                      label="Instituição de ensino"
                      placeholder="Ex.: Fatec São Paulo"
                      value={form.instituicao}
                      onChange={(event) => updateField('instituicao', event.target.value)}
                    />
                    <InputField
                      id="perfil-curso"
                      label="Curso"
                      placeholder="Ex.: Ciência da Computação"
                      value={form.curso}
                      onChange={(event) => updateField('curso', event.target.value)}
                    />
                    <InputField
                      id="perfil-semestre"
                      label="Semestre ou previsão"
                      placeholder="Ex.: 4º semestre"
                      value={form.semestre}
                      onChange={(event) => updateField('semestre', event.target.value)}
                    />
                  </div>
                </section>

                <section className="rounded-2xl bg-surface p-6 shadow-card">
                  <h2 className="text-base font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                    Dados e contato
                  </h2>
                  <div className="mt-5 space-y-2">
                    <InputField
                      id="perfil-nome"
                      label="Nome completo"
                      placeholder="Seu nome completo"
                      autoComplete="name"
                      value={form.nome}
                      onChange={(event) => updateField('nome', event.target.value)}
                      error={fieldErrors.nome}
                      required
                    />
                    <InputField
                      id="perfil-email"
                      type="email"
                      label="E-mail"
                      placeholder="voce@email.com"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => updateField('email', event.target.value)}
                      error={fieldErrors.email}
                      required
                    />
                    <InputField
                      id="perfil-telefone"
                      type="tel"
                      inputMode="tel"
                      label="Telefone"
                      placeholder="(00) 00000-0000"
                      autoComplete="tel"
                      value={form.telefone}
                      onChange={(event) => updateField('telefone', formatTelefone(event.target.value))}
                    />
                    <InputField
                      id="perfil-github"
                      type="url"
                      label="GitHub"
                      placeholder="github.com/seuusuario"
                      value={form.github}
                      onChange={(event) => updateField('github', event.target.value)}
                      error={fieldErrors.github}
                    />
                    <InputField
                      id="perfil-linkedin"
                      type="url"
                      label="LinkedIn"
                      placeholder="linkedin.com/in/seuperfil"
                      value={form.linkedin}
                      onChange={(event) => updateField('linkedin', event.target.value)}
                      error={fieldErrors.linkedin}
                    />
                  </div>
                </section>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Coluna principal (leitura) */}
              <div className="space-y-6 lg:col-span-8">
                <section className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                  <h2 className="text-lg font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                    Sobre mim
                  </h2>
                  {perfil.bio ? (
                    <p className="mt-3 whitespace-pre-line text-sm leading-[1.65] text-ink-muted">
                      {perfil.bio}
                    </p>
                  ) : (
                    <p className="mt-3 text-sm leading-[1.5] text-ink-subtle">
                      Nenhuma apresentação adicionada ainda.
                    </p>
                  )}
                </section>

                <section className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-lg font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                      Habilidades
                    </h2>
                    {userSkills.length > 0 && (
                      <span className="text-xs font-medium tabular-nums leading-[1.4] text-ink-muted">
                        {skillsCountLabel}
                      </span>
                    )}
                  </div>

                  {groupedUserSkills.length > 0 ? (
                    <div className="mt-5 space-y-5">
                      {groupedUserSkills.map(([category, items]) => (
                        <div key={category}>
                          <h3 className="text-xs font-semibold uppercase tracking-[0.04em] text-ink-subtle">
                            {category}
                          </h3>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {items.map((skill) => (
                              <SkillChip key={skill.id} label={skill.nome} />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-col items-start gap-4 rounded-xl bg-canvas-subtle p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <Sparkles
                          className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        <p className="text-sm leading-[1.5] text-ink-muted">
                          Selecionar suas habilidades ativa o cálculo de compatibilidade nas vagas disponíveis.
                        </p>
                      </div>
                      <Button variant="secondary" size="sm" onClick={enterEditMode}>
                        Selecionar habilidades
                      </Button>
                    </div>
                  )}
                </section>
              </div>

              {/* Coluna lateral (leitura) */}
              <div className="space-y-6 lg:col-span-4">
                <section className="rounded-2xl bg-surface p-6 shadow-card">
                  <h2 className="text-base font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                    Formação acadêmica
                  </h2>
                  <div className="mt-5 space-y-4">
                    <InfoRow
                      icon={Building2}
                      label="Instituição"
                      value={perfil.instituicao}
                    />
                    <InfoRow
                      icon={GraduationCap}
                      label="Curso"
                      value={perfil.curso}
                    />
                    <InfoRow
                      icon={Calendar}
                      label="Semestre ou previsão"
                      value={perfil.semestre}
                    />
                  </div>
                </section>

                <section className="rounded-2xl bg-surface p-6 shadow-card">
                  <h2 className="text-base font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                    Contato e links
                  </h2>
                  <div className="mt-5 space-y-4">
                    <InfoRow icon={Mail} label="E-mail" value={perfil.email} />
                    <InfoRow
                      icon={Phone}
                      label="Telefone"
                      value={perfil.telefone ? formatTelefone(perfil.telefone) : ''}
                    />
                    <InfoRow
                      icon={Github}
                      label="GitHub"
                      value={perfil.github}
                      href={perfil.github}
                    />
                    <InfoRow
                      icon={Linkedin}
                      label="LinkedIn"
                      value={perfil.linkedin}
                      href={perfil.linkedin}
                    />
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  )
}
