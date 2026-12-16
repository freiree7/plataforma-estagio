import {
  BarChart3,
  Cloud,
  Code2,
  Database,
  Layers,
  Tag,
  Users,
} from 'lucide-react'
import { getSkillBrandIcon } from '../../lib/skillIcons'
import { normalizeText } from '../../lib/format'

/**
 * Modo padrão dos ícones de habilidade:
 * - 'brand': cores oficiais de cada tecnologia
 * - 'mono': monocromático minimalista na paleta do Vertex (currentColor)
 */
export const DEFAULT_SKILL_ICON_TONE = 'brand'

function getFallbackIcon(category = '') {
  const key = normalizeText(category)
  if (key.includes('linguag')) return Code2
  if (key.includes('framework') || key.includes('bibliotec')) return Layers
  if (key.includes('banco') || key.includes('dado')) return Database
  if (key.includes('ferrament') || key.includes('cloud')) return Cloud
  if (key.includes('design')) return BarChart3
  if (key.includes('soft')) return Users
  return Tag
}

/** Ícone de habilidade com suporte fácil a troca entre colorido ('brand') e monocromático ('mono'). */
export function SkillIcon({
  name,
  category,
  tone = DEFAULT_SKILL_ICON_TONE,
  className = 'h-3.5 w-3.5 shrink-0',
}) {
  const brand = getSkillBrandIcon(name)

  if (brand) {
    const isWhiteBrand = brand.hex.toUpperCase() === 'FFFFFF'
    const fill = tone === 'brand' && !isWhiteBrand ? `#${brand.hex}` : 'currentColor'

    return (
      <svg
        viewBox="0 0 24 24"
        fill={fill}
        aria-hidden="true"
        className={className}
      >
        <path d={brand.path} />
      </svg>
    )
  }

  const Fallback = getFallbackIcon(category)
  return (
    <Fallback
      strokeWidth={1.75}
      aria-hidden="true"
      className={`${className} ${tone === 'mono' ? 'text-current' : 'text-ink-muted'}`}
    />
  )
}
