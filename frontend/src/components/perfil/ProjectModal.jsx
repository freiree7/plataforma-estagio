import { useEffect, useId, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, X } from 'lucide-react'
import { api } from '../../services/api'
import { normalizeExternalUrl } from '../../lib/format'
import { normalizeProjectImage } from '../../lib/image'
import { Button } from '../ui/Button'
import { InputField } from '../ui/InputField'
import { Modal } from '../ui/Modal'

const MAX_IMAGES = 6
const MAX_DESC_LENGTH = 1200

const EMPTY_PROJECT = {
  titulo: '',
  descricao: '',
  tecnologias: '',
  link_repo: '',
  link_demo: '',
  imagens: [],
}

/** Modal de criação e edição de projeto do portfólio com padronização de telas em 16:9. */
export function ProjectModal({ open, projeto, onClose, onSaved }) {
  const isEditing = Boolean(projeto?.id)
  const descId = useId()
  const fileInputRef = useRef(null)

  const [form, setForm] = useState(EMPTY_PROJECT)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [processingImages, setProcessingImages] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setFieldErrors({})
    setSubmitError('')
    setProcessingImages(false)
    setSaving(false)

    if (projeto) {
      setForm({
        titulo: projeto.titulo || '',
        descricao: projeto.descricao || '',
        tecnologias: projeto.tecnologias || '',
        link_repo: projeto.link_repo || '',
        link_demo: projeto.link_demo || '',
        imagens: Array.isArray(projeto.imagens) ? projeto.imagens.map((img) => img.url) : [],
      })
    } else {
      setForm(EMPTY_PROJECT)
    }
  }, [open, projeto])

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }))
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  async function handleFilesChange(event) {
    const files = [...(event.target.files || [])]
    event.target.value = ''
    if (!files.length) return

    const remaining = MAX_IMAGES - form.imagens.length
    if (remaining <= 0) {
      setSubmitError(`Você já atingiu o limite de ${MAX_IMAGES} telas por projeto.`)
      return
    }

    const selected = files.slice(0, remaining)
    setSubmitError(
      files.length > remaining
        ? `Apenas as primeiras ${remaining} imagens foram adicionadas (limite de ${MAX_IMAGES}).`
        : '',
    )

    setProcessingImages(true)
    try {
      const normalizedList = []
      for (const file of selected) {
        const dataUrl = await normalizeProjectImage(file)
        normalizedList.push(dataUrl)
      }
      setForm((prev) => ({
        ...prev,
        imagens: [...prev.imagens, ...normalizedList].slice(0, MAX_IMAGES),
      }))
    } catch (err) {
      setSubmitError(err.message || 'Não foi possível processar uma das imagens.')
    } finally {
      setProcessingImages(false)
    }
  }

  function removeImage(index) {
    setForm((prev) => ({
      ...prev,
      imagens: prev.imagens.filter((_, idx) => idx !== index),
    }))
  }

  function moveImage(index, direction) {
    setForm((prev) => {
      const next = [...prev.imagens]
      const target = index + direction
      if (target < 0 || target >= next.length) return prev
      const [moved] = next.splice(index, 1)
      next.splice(target, 0, moved)
      return { ...prev, imagens: next }
    })
  }

  function validate() {
    const errors = {}
    const titulo = form.titulo.trim()
    if (!titulo) {
      errors.titulo = 'Informe o título do projeto.'
    } else if (titulo.length < 2) {
      errors.titulo = 'O título deve ter pelo menos 2 caracteres.'
    }

    if (form.link_repo.trim() && normalizeExternalUrl(form.link_repo) === null) {
      errors.link_repo = 'Informe um link válido (ex.: github.com/usuario/projeto).'
    }

    if (form.link_demo.trim() && normalizeExternalUrl(form.link_demo) === null) {
      errors.link_demo = 'Informe um link válido (ex.: meuprojeto.vercel.app).'
    }

    return errors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving || processingImages) return

    setSubmitError('')
    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSaving(true)
    try {
      const payload = {
        titulo: form.titulo.trim(),
        descricao: form.descricao.trim(),
        tecnologias: form.tecnologias.trim(),
        link_repo: form.link_repo.trim() ? normalizeExternalUrl(form.link_repo) : '',
        link_demo: form.link_demo.trim() ? normalizeExternalUrl(form.link_demo) : '',
        imagens: form.imagens,
      }

      const saved = isEditing
        ? await api.put(`/api/perfil/projetos/${projeto.id}`, payload)
        : await api.post('/api/perfil/projetos', payload)

      onSaved(saved, isEditing)
      onClose()
    } catch (err) {
      setSubmitError(err.message || 'Não foi possível salvar o projeto.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={isEditing ? 'Editar projeto' : 'Adicionar projeto'}
      description="Destaque projetos pessoais ou acadêmicos com capturas das principais telas."
      panelClassName="max-w-[640px]"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <InputField
          id="projeto-titulo"
          label="Título do projeto"
          placeholder="Ex.: Sistema de Gestão Acadêmica"
          maxLength={120}
          value={form.titulo}
          onChange={(event) => updateField('titulo', event.target.value)}
          error={fieldErrors.titulo}
          required
        />

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor={descId} className="text-sm font-semibold leading-[1.4] text-ink">
              Descrição
            </label>
            <span className="text-xs tabular-nums text-ink-subtle">
              {form.descricao.length} / {MAX_DESC_LENGTH}
            </span>
          </div>
          <textarea
            id={descId}
            rows={3}
            maxLength={MAX_DESC_LENGTH}
            value={form.descricao}
            onChange={(event) => updateField('descricao', event.target.value)}
            placeholder="Explique qual problema o projeto resolve e o que você desenvolveu."
            className="mt-1.5 block w-full resize-y rounded-[10px] border border-ink/12 bg-surface px-3.5 py-2.5 text-sm leading-[1.5] text-ink placeholder:text-ink-subtle/80 transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-ink/25 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 motion-reduce:transition-none"
          />
        </div>

        <InputField
          id="projeto-tecnologias"
          label="Tecnologias utilizadas"
          placeholder="Ex.: React, Node.js, MySQL"
          helperText="Separe por vírgula para exibir como etiquetas no card"
          maxLength={300}
          value={form.tecnologias}
          onChange={(event) => updateField('tecnologias', event.target.value)}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InputField
            id="projeto-repo"
            type="url"
            label="Link do repositório"
            placeholder="github.com/usuario/projeto"
            value={form.link_repo}
            onChange={(event) => updateField('link_repo', event.target.value)}
            error={fieldErrors.link_repo}
          />
          <InputField
            id="projeto-demo"
            type="url"
            label="Link de demonstração"
            placeholder="meuprojeto.vercel.app"
            value={form.link_demo}
            onChange={(event) => updateField('link_demo', event.target.value)}
            error={fieldErrors.link_demo}
          />
        </div>

        {/* Upload de telas normalizadas 16:9 */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-semibold leading-[1.4] text-ink">
              Telas do projeto
            </span>
            <span className="text-xs tabular-nums text-ink-subtle">
              {form.imagens.length} / {MAX_IMAGES} · padrão 16:9 automático
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFilesChange}
            className="sr-only"
          />

          <button
            type="button"
            disabled={processingImages || form.imagens.length >= MAX_IMAGES}
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed border-ink/20 bg-canvas-subtle/60 px-4 py-4 text-sm font-medium text-ink-muted transition-[border-color,color,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-ink/45 hover:text-ink disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
          >
            {processingImages ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Padronizando imagens para 16:9...</span>
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Selecionar capturas de tela (JPG, PNG ou WebP)</span>
              </>
            )}
          </button>

          {form.imagens.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {form.imagens.map((url, index) => (
                <div
                  key={`${url.slice(0, 32)}-${index}`}
                  className="group relative aspect-video overflow-hidden rounded-xl border border-ink/10 bg-canvas-subtle"
                >
                  <img
                    src={url}
                    alt={`Prévia da tela ${index + 1}`}
                    className="h-full w-full object-cover"
                  />

                  <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1">
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => moveImage(index, -1)}
                          aria-label={`Mover tela ${index + 1} para a esquerda`}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink shadow-card transition-transform duration-200 hover:scale-110 active:scale-95"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                        </button>
                      )}
                      {index < form.imagens.length - 1 && (
                        <button
                          type="button"
                          onClick={() => moveImage(index, 1)}
                          aria-label={`Mover tela ${index + 1} para a direita`}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink shadow-card transition-transform duration-200 hover:scale-110 active:scale-95"
                        >
                          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label={`Remover tela ${index + 1}`}
                      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink shadow-card transition-[color,scale] duration-200 hover:scale-110 hover:text-danger active:scale-95"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {submitError && (
          <p role="alert" className="text-xs font-medium text-danger">
            {submitError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={saving} disabled={processingImages}>
            {isEditing ? 'Salvar projeto' : 'Adicionar projeto'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
