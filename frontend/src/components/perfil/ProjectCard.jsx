import { useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Image as ImageIcon,
  Pencil,
  Trash2,
} from 'lucide-react'
import { SkillChip } from '../ui/SkillChip'
import { normalizeExternalUrl } from '../../lib/format'

/** Card de projeto do portfólio com carrossel de telas padronizadas em 16:9. */
export function ProjectCard({ projeto, onEdit, onDelete }) {
  const imagens = Array.isArray(projeto.imagens) ? projeto.imagens : []
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (activeIndex >= imagens.length) {
      setActiveIndex(0)
    }
  }, [activeIndex, imagens.length])

  const tecnologias = (projeto.tecnologias || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

  const repoHref = projeto.link_repo ? normalizeExternalUrl(projeto.link_repo) : null
  const demoHref = projeto.link_demo ? normalizeExternalUrl(projeto.link_demo) : null
  const total = imagens.length

  function prevSlide() {
    if (total <= 1) return
    setActiveIndex((prev) => (prev - 1 + total) % total)
  }

  function nextSlide() {
    if (total <= 1) return
    setActiveIndex((prev) => (prev + 1) % total)
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-surface shadow-card transition-[box-shadow,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-card-elevated motion-reduce:transition-none">
      {/* Carrossel 16:9 padronizado */}
      <div className="relative aspect-video w-full overflow-hidden bg-canvas-subtle">
        {total > 0 ? (
          <>
            <div
              className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
            >
              {imagens.map((img, index) => (
                <div key={img.id || `${img.url}-${index}`} className="h-full w-full shrink-0">
                  <img
                    src={img.url}
                    alt={`${projeto.titulo}, tela ${index + 1} de ${total}`}
                    loading="lazy"
                    className="h-full w-full object-cover select-none"
                  />
                </div>
              ))}
            </div>

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Foto anterior do projeto"
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink shadow-card backdrop-blur-xs transition-[scale,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:bg-surface active:scale-95 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Próxima foto do projeto"
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink shadow-card backdrop-blur-xs transition-[scale,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:bg-surface active:scale-95 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>

                <span className="absolute right-3 top-3 rounded-full bg-ink/75 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-white backdrop-blur-xs">
                  {activeIndex + 1} / {total}
                </span>

                <div
                  role="tablist"
                  aria-label="Selecionar tela do projeto"
                  className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-ink/55 px-2.5 py-1.5 backdrop-blur-xs"
                >
                  {imagens.map((img, index) => {
                    const active = index === activeIndex
                    return (
                      <button
                        key={img.id || index}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Ver tela ${index + 1}`}
                        onClick={() => setActiveIndex(index)}
                        className={[
                          'h-1.5 cursor-pointer rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-white motion-reduce:transition-none',
                          active ? 'w-4 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/85',
                        ].join(' ')}
                      />
                    )
                  })}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink-subtle">
            <ImageIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-xs font-medium">Nenhuma tela adicionada</span>
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
              {projeto.titulo}
            </h3>

            {(onEdit || onDelete) && (
              <div className="-mr-1 -mt-1 flex shrink-0 items-center gap-1">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(projeto)}
                    aria-label={`Editar projeto ${projeto.titulo}`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-[color,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(projeto)}
                    aria-label={`Excluir projeto ${projeto.titulo}`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-[color,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:text-danger active:scale-95 focus-visible:outline-2 focus-visible:outline-danger motion-reduce:transition-none"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>

          {projeto.descricao && (
            <p className="mt-2.5 whitespace-pre-line text-[15px] leading-[1.65] text-ink-muted">
              {projeto.descricao}
            </p>
          )}

          {tecnologias.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {tecnologias.map((tech, index) => (
                <SkillChip key={`${tech}-${index}`} label={tech} />
              ))}
            </div>
          )}
        </div>

        {(repoHref || demoHref) && (
          <div className="mt-5 flex flex-wrap items-center gap-5 pt-1">
            {repoHref && (
              <a
                href={repoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-1.5 text-[15px] font-medium text-ink transition-colors duration-300 hover:text-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <Github className="h-4 w-4 text-ink-muted" strokeWidth={1.6} aria-hidden="true" />
                <span>Repositório</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                />
              </a>
            )}
            {demoHref && (
              <a
                href={demoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-1.5 text-[15px] font-medium text-ink transition-colors duration-300 hover:text-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <ExternalLink className="h-4 w-4 text-ink-muted" strokeWidth={1.6} aria-hidden="true" />
                <span>Ver projeto</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-ink transition-[scale] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
