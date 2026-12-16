import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Pencil,
  Phone,
  Plus,
  Sparkles,
} from 'lucide-react'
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
import { Modal } from '../components/ui/Modal'
import { SkillChip } from '../components/ui/SkillChip'
import { SkillSelector } from '../components/ui/SkillSelector'
import { ProjectCard } from '../components/perfil/ProjectCard'
import { ProjectModal } from '../components/perfil/ProjectModal'

const BIO_MAX_LENGTH = 1000

const CATEGORY_ORDER = [
  'Linguagens',
  'Frameworks e Bibliotecas',
  'Bancos de Dados',
  'Ferramentas e Cloud',
  'Dados e Design',
  'Soft Skills',
  'Outras',
]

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
  const map = new Map()
  for (const item of skills) {
    const category = item.categoria || 'Outras'
    if (!map.has(category)) map.set(category, [])
    map.get(category).push(item)
  }

  const ordered = []
  for (const category of CATEGORY_ORDER) {
    const items = map.get(category)
    if (items?.length) {
      ordered.push([category, items])
      map.delete(category)
    }
  }
  for (const [category, items] of map.entries()) {
    ordered.push([category, items])
  }
  return ordered
}

function PerfilSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando perfil" className="space-y-6">
      <div className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="flex items-start gap-5">
            <div className="h-16 w-16 shrink-0 animate-pulse rounded-full bg-canvas-subtle sm:h-20 sm:w-20" />
            <div className="space-y-2.5">
              <div className="h-7 w-48 animate-pulse rounded-lg bg-canvas-subtle" />
              <div className="h-4 w-80 max-w-full animate-pulse rounded-md bg-canvas-subtle" />
              <div className="h-4 w-64 max-w-full animate-pulse rounded-md bg-canvas-subtle" />
            </div>
          </div>
          <div className="h-11 w-36 animate-pulse rounded-[10px] bg-canvas-subtle" />
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
          <div className="h-6 w-44 animate-pulse rounded-md bg-canvas-subtle" />
          <div className="mt-5 space-y-4">
            <div className="h-4 w-3/4 animate-pulse rounded bg-canvas-subtle" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-canvas-subtle" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-canvas-subtle" />
          </div>
        </div>
        <div className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
          <div className="h-6 w-36 animate-pulse rounded-md bg-canvas-subtle" />
          <div className="mt-5 space-y-4">
            <div className="h-4 w-48 animate-pulse rounded bg-canvas-subtle" />
            <div className="h-4 w-40 animate-pulse rounded bg-canvas-subtle" />
            <div className="h-4 w-44 animate-pulse rounded bg-canvas-subtle" />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
        <div className="h-6 w-32 animate-pulse rounded-md bg-canvas-subtle" />
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-16 animate-pulse rounded-lg bg-canvas-subtle" />
          <div className="h-16 animate-pulse rounded-lg bg-canvas-subtle" />
          <div className="h-16 animate-pulse rounded-lg bg-canvas-subtle" />
        </div>
      </div>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value, href, size = 'default' }) {
  const safeHref = href ? normalizeExternalUrl(href) : null
  const isLarge = size === 'lg'

  return (
    <div className="flex items-start gap-4">
      <div
        className={[
          'mt-0.5 flex shrink-0 items-center justify-center rounded-xl bg-canvas-subtle text-ink-muted',
          isLarge ? 'h-12 w-12' : 'h-10 w-10',
        ].join(' ')}
      >
        <Icon className={isLarge ? 'h-5 w-5' : 'h-[18px] w-[18px]'} strokeWidth={1.6} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
          {label}
        </p>
        {safeHref ? (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className={[
              'group relative mt-0.5 inline-flex max-w-full items-center gap-1.5 font-medium leading-[1.45] text-ink transition-colors duration-300 hover:text-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
              isLarge ? 'text-[17px]' : 'text-base',
            ].join(' ')}
          >
            <span className="truncate">{formatLinkLabel(value)}</span>
            <ExternalLink
              className="h-4 w-4 shrink-0 text-ink-subtle"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
            />
          </a>
        ) : value ? (
          <p
            className={[
              'mt-0.5 break-words font-medium leading-[1.45] text-ink',
              isLarge ? 'text-[17px]' : 'text-base',
            ].join(' ')}
          >
            {value}
          </p>
        ) : (
          <p
            className={[
              'mt-0.5 leading-[1.45] text-ink-subtle',
              isLarge ? 'text-base' : 'text-[15px]',
            ].join(' ')}
          >
            Não informado
          </p>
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
  const [catalogList, setCatalogList] = useState([])
  const [projetos, setProjetos] = useState([])

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [editing, setEditing] = useState(false)
  const [autoFocusSkills, setAutoFocusSkills] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [selectedSkillIds, setSelectedSkillIds] = useState(() => new Set())
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const skillsSectionRef = useRef(null)
  const focusSkillsPendingRef = useRef(false)

  const [projectModalOpen, setProjectModalOpen] = useState(false)
  const [editingProjeto, setEditingProjeto] = useState(null)
  const [deletingProjeto, setDeletingProjeto] = useState(null)
  const [deletingInProgress, setDeletingInProgress] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const [perfilData, minhasHabilidades, catalogo, meusProjetos] = await Promise.all([
        api.get('/api/usuarios/perfil'),
        api.get('/api/perfil/habilidades'),
        api.get('/api/habilidades'),
        api.get('/api/perfil/projetos'),
      ])

      const habilidadesLista = Array.isArray(minhasHabilidades) ? minhasHabilidades : []
      const catalogFlat = Object.entries(catalogo || {}).flatMap(([categoria, items]) =>
        (Array.isArray(items) ? items : []).map((item) => ({
          id: item.id,
          nome: item.nome,
          categoria,
        })),
      )

      setPerfil(perfilData)
      setUserSkills(habilidadesLista)
      setCatalogList(catalogFlat)
      setProjetos(Array.isArray(meusProjetos) ? meusProjetos : [])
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

  const hasAcademicData = Boolean(
    perfil?.instituicao || perfil?.curso || perfil?.semestre,
  )

  const hasUnsavedChanges = useMemo(() => {
    if (!editing || !perfil) return false
    const baseline = profileToForm(perfil)
    const formChanged = Object.keys(baseline).some((key) => form[key] !== baseline[key])
    if (formChanged) return true

    const initialIds = new Set(userSkills.map((item) => item.id))
    if (initialIds.size !== selectedSkillIds.size) return true
    for (const id of selectedSkillIds) {
      if (!initialIds.has(id)) return true
    }
    return false
  }, [editing, perfil, form, userSkills, selectedSkillIds])

  function startEditing(focusSkills) {
    focusSkillsPendingRef.current = focusSkills
    setAutoFocusSkills(focusSkills)
    setForm(profileToForm(perfil))
    setSelectedSkillIds(new Set(userSkills.map((item) => item.id)))
    setFieldErrors({})
    setFeedback(null)
    setEditing(true)
  }

  function enterEditMode() {
    startEditing(false)
  }

  function enterEditSkills() {
    startEditing(true)
  }

  useEffect(() => {
    if (!editing || !focusSkillsPendingRef.current) return undefined
    focusSkillsPendingRef.current = false
    const frame = requestAnimationFrame(() => {
      skillsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
    return () => cancelAnimationFrame(frame)
  }, [editing])

  function cancelEdit() {
    focusSkillsPendingRef.current = false
    setAutoFocusSkills(false)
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

  function handleSkillCreated(skill) {
    if (!skill?.id) return
    setCatalogList((prev) => (prev.some((item) => item.id === skill.id) ? prev : [...prev, skill]))
    setSelectedSkillIds((prev) => {
      const next = new Set(prev)
      next.add(skill.id)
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

  function openNewProjectModal() {
    setEditingProjeto(null)
    setProjectModalOpen(true)
  }

  function openEditProjectModal(projeto) {
    setEditingProjeto(projeto)
    setProjectModalOpen(true)
  }

  function handleProjectSaved(savedProjeto, wasEditing) {
    setProjetos((prev) => {
      if (wasEditing) {
        return prev.map((item) => (item.id === savedProjeto.id ? savedProjeto : item))
      }
      return [savedProjeto, ...prev]
    })
    setFeedback({
      type: 'success',
      message: wasEditing
        ? 'Projeto atualizado no portfólio.'
        : 'Projeto adicionado ao portfólio.',
    })
  }

  async function confirmDeleteProject() {
    if (!deletingProjeto || deletingInProgress) return
    setDeletingInProgress(true)
    try {
      await api.delete(`/api/perfil/projetos/${deletingProjeto.id}`)
      setProjetos((prev) => prev.filter((item) => item.id !== deletingProjeto.id))
      setDeletingProjeto(null)
      setFeedback({ type: 'success', message: 'Projeto removido do portfólio.' })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Não foi possível excluir o projeto.',
      })
      setDeletingProjeto(null)
    } finally {
      setDeletingInProgress(false)
    }
  }

  return (
    <>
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
        <div className="space-y-8">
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

            {editing ? (
              <form id={formId} onSubmit={handleSave} noValidate className="space-y-6">
                {/* Cabeçalho de identidade + Bio (edição) */}
                <header className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                  <div className="flex items-center gap-4 sm:gap-5">
                    <div
                      aria-hidden="true"
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink font-display text-xl font-semibold tracking-tight text-white sm:h-20 sm:w-20 sm:text-2xl"
                    >
                      {getInitials(form.nome || perfil.nome)}
                    </div>
                    <div className="min-w-0">
                      <h1 className="truncate text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-ink sm:text-[34px]">
                        {form.nome.trim() || perfil.nome}
                      </h1>
                      <p className="mt-1 text-[15px] leading-[1.45] text-ink-muted">
                        Editando apresentação, formação, contato e habilidades.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <label htmlFor={bioId} className="text-sm font-semibold leading-[1.4] text-ink">
                        Apresentação (Bio)
                      </label>
                      <span className="text-xs tabular-nums leading-[1.4] text-ink-subtle">
                        {form.bio.length} / {BIO_MAX_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id={bioId}
                      rows={3}
                      maxLength={BIO_MAX_LENGTH}
                      value={form.bio}
                      onChange={(event) => updateField('bio', event.target.value)}
                      placeholder="Resuma seu foco de estágio, interesses e projetos em andamento."
                      className="mt-2 block w-full resize-y rounded-[10px] border border-ink/12 bg-surface px-3.5 py-2.5 text-sm leading-[1.55] text-ink placeholder:text-ink-subtle/80 transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-ink/25 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 motion-reduce:transition-none"
                    />
                  </div>
                </header>

                {/* Linha 1 (50% / 50%): Formação acadêmica + Dados e contato */}
                <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
                  <section className="flex h-full flex-col rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                    <h2 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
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

                  <section className="flex h-full flex-col rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                    <h2 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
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

                {/* Linha 2 (largura total): Habilidades */}
                <section ref={skillsSectionRef} className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                  <div>
                    <h2 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                      Habilidades
                    </h2>
                    <p className="mt-1.5 text-sm leading-[1.5] text-ink-muted">
                      Busque no catálogo ou adicione qualquer tecnologia do seu stack.
                    </p>
                  </div>

                  <div className="mt-6">
                    <SkillSelector
                      catalog={catalogList}
                      selectedIds={selectedSkillIds}
                      onToggle={toggleSkill}
                      onSkillCreated={handleSkillCreated}
                      autoFocus={autoFocusSkills}
                    />
                  </div>
                </section>
              </form>
            ) : (
              <div className="space-y-6">
                {/* Cabeçalho de identidade + Bio (leitura) */}
                <header className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                  <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-4 sm:gap-5">
                      <div
                        aria-hidden="true"
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink font-display text-xl font-semibold tracking-tight text-white sm:h-20 sm:w-20 sm:text-2xl"
                      >
                        {getInitials(perfil.nome)}
                      </div>
                      <div className="min-w-0 max-w-2xl">
                        <h1 className="truncate text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-ink sm:text-[34px]">
                          {perfil.nome}
                        </h1>
                        {perfil.bio ? (
                          <p className="mt-2.5 whitespace-pre-line text-base leading-[1.65] text-ink-muted">
                            {perfil.bio}
                          </p>
                        ) : (
                          <p className="mt-2 text-[15px] leading-[1.5] text-ink-subtle">
                            Adicione uma breve apresentação sobre você ao editar o perfil.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-3 self-start">
                      <Button onClick={enterEditMode}>
                        <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        Editar perfil
                      </Button>
                    </div>
                  </div>
                </header>

                {/* Linha 1 (50% / 50%): Formação acadêmica + Contato e links */}
                <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
                  <section className="flex h-full flex-col rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                    <h2 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                      Formação acadêmica
                    </h2>
                    {hasAcademicData ? (
                      <div className="mt-6 flex flex-1 flex-col justify-between gap-6 py-1">
                        <InfoRow
                          size="lg"
                          icon={Building2}
                          label="Instituição"
                          value={perfil.instituicao}
                        />
                        <InfoRow
                          size="lg"
                          icon={GraduationCap}
                          label="Curso"
                          value={perfil.curso}
                        />
                        <InfoRow
                          size="lg"
                          icon={Calendar}
                          label="Semestre ou previsão"
                          value={perfil.semestre}
                        />
                      </div>
                    ) : (
                    <div className="mt-4 flex flex-1 flex-col justify-between gap-5">
                      <div className="flex items-start gap-4">
                        <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-surface text-ink-muted">
                          <GraduationCap className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                        </div>
                        <p className="text-[15px] leading-[1.6] text-ink-muted">
                          Adicione sua instituição, curso e semestre atual para destacar sua formação
                          para as empresas.
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        size="md"
                        onClick={enterEditMode}
                        className="self-start"
                      >
                        Informar formação
                      </Button>
                    </div>
                    )}
                  </section>

                  <section className="flex h-full flex-col rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                    <h2 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                      Contato e links
                    </h2>
                    <div className="mt-6 space-y-5">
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

                {/* Linha 2 (largura total, fluxo proporcional sem vãos): Habilidades */}
                <section className="rounded-2xl bg-surface p-6 shadow-card sm:p-8">
                  <h2 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                    Habilidades
                  </h2>

                  {groupedUserSkills.length > 0 ? (
                    <div
                      className={[
                        'mt-6 grid gap-x-10 gap-y-7',
                        groupedUserSkills.length === 1
                          ? 'grid-cols-1'
                          : groupedUserSkills.length === 2
                            ? 'grid-cols-1 md:grid-cols-2'
                            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
                      ].join(' ')}
                    >
                      {groupedUserSkills.map(([category, items]) => (
                        <div key={category} className="min-w-0">
                          <h3 className="text-sm font-semibold uppercase tracking-[0.06em] text-ink-muted">
                            {category}
                          </h3>
                          <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                            {items.map((skill) => (
                              <SkillChip
                                key={skill.id}
                                label={skill.nome}
                                category={category}
                                size="md"
                              />
                            ))}
                            <button
                              type="button"
                              onClick={enterEditSkills}
                              aria-label={`Adicionar habilidade em ${category}`}
                              title="Adicionar habilidade"
                              className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border border-dashed border-ink/25 bg-surface text-ink-muted transition-[color,border-color,box-shadow,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 hover:border-ink hover:text-ink hover:shadow-[0_4px_12px_-4px_rgb(28_25_23/0.18)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
                            >
                              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-4">
                        <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-surface text-ink-muted">
                          <Sparkles className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                        </div>
                        <p className="text-[15px] leading-[1.6] text-ink-muted">
                          Selecionar suas habilidades ativa o cálculo de compatibilidade nas vagas
                          disponíveis.
                        </p>
                      </div>
                      <Button variant="secondary" size="md" onClick={enterEditMode}>
                        Selecionar habilidades
                      </Button>
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>

          {/* Seção dedicada de Portfólio de projetos */}
          <section aria-label="Portfólio de projetos" className="space-y-5 pt-2">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-semibold leading-[1.2] tracking-[-0.02em] text-ink">
                  Portfólio de projetos
                </h2>
                <p className="mt-1.5 text-[15px] leading-[1.5] text-ink-muted">
                  Apresente seus projetos práticos com capturas de tela e tecnologias utilizadas.
                </p>
              </div>
              <Button onClick={openNewProjectModal} className="self-start sm:self-auto">
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                Adicionar projeto
              </Button>
            </div>

            {projetos.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {projetos.map((projeto) => (
                  <ProjectCard
                    key={projeto.id}
                    projeto={projeto}
                    onEdit={openEditProjectModal}
                    onDelete={setDeletingProjeto}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FolderGit2}
                title="Nenhum projeto no portfólio ainda"
                description="Mostre aplicações reais, trabalhos da faculdade ou estudos com imagens das principais telas."
                actionLabel="Adicionar primeiro projeto"
                onAction={openNewProjectModal}
              />
            )}
          </section>

          {/* Barra de ação flutuante acompanha até o fim do portfólio */}
          {editing && (
            <div className="sticky bottom-5 z-30">
              <div className="page-enter flex flex-col gap-3 rounded-2xl border border-ink/10 bg-surface/95 px-5 py-3.5 shadow-card-elevated backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5 text-[15px] font-medium text-ink-muted">
                  <span
                    aria-hidden="true"
                    className={[
                      'h-2 w-2 shrink-0 rounded-full transition-colors duration-300',
                      hasUnsavedChanges ? 'bg-warning' : 'bg-ink-subtle/50',
                    ].join(' ')}
                  />
                  <span>
                    {hasUnsavedChanges ? 'Alterações não salvas' : 'Modo de edição ativo'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <Button variant="secondary" size="md" onClick={cancelEdit} disabled={saving}>
                    Cancelar
                  </Button>
                  <Button type="submit" form={formId} size="md" isLoading={saving}>
                    {saving ? 'Salvando...' : 'Salvar alterações'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <ProjectModal
        open={projectModalOpen}
        projeto={editingProjeto}
        onClose={() => {
          setProjectModalOpen(false)
          setEditingProjeto(null)
        }}
        onSaved={handleProjectSaved}
      />

      <Modal
        open={Boolean(deletingProjeto)}
        onClose={deletingInProgress ? () => {} : () => setDeletingProjeto(null)}
        title="Excluir projeto"
        description={
          deletingProjeto
            ? `Tem certeza de que deseja remover "${deletingProjeto.titulo}" do seu portfólio?`
            : ''
        }
      >
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => setDeletingProjeto(null)}
            disabled={deletingInProgress}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            isLoading={deletingInProgress}
            onClick={confirmDeleteProject}
          >
            Excluir projeto
          </Button>
        </div>
      </Modal>
    </>
  )
}
