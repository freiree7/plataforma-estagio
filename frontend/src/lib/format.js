export const TIPO_LABEL = {
  remoto: 'Remoto',
  presencial: 'Presencial',
  hibrido: 'Híbrido',
}

export function getInitials(nome = '') {
  const parts = nome.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'V'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function normalizeText(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

/** Extrai o valor numérico de textos como "R$ 1.200,00". Retorna null para "A combinar". */
export function parseBolsa(texto) {
  if (!texto) return null
  const match = String(texto).match(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?/)
  if (!match) return null
  const inteiro = match[1].replace(/\./g, '')
  const valor = Number(match[2] ? `${inteiro}.${match[2]}` : inteiro)
  return Number.isNaN(valor) ? null : valor
}

/** Prazo vindo do MySQL (ISO ou YYYY-MM-DD) para "15/05" (ou "15/05/2027" em outro ano). */
export function formatPrazo(data) {
  if (!data) return null
  const match = String(data).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null
  const [, ano, mes, dia] = match
  const sameYear = Number(ano) === new Date().getFullYear()
  return sameYear ? `${dia}/${mes}` : `${dia}/${mes}/${ano}`
}

/** Data vinda do MySQL (ISO ou YYYY-MM-DD) para "15/05/2026". */
export function formatDate(data) {
  if (!data) return null
  const match = String(data).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null
  const [, ano, mes, dia] = match
  return `${dia}/${mes}/${ano}`
}

/** Formata telefone brasileiro para (00) 0000-0000 ou (00) 00000-0000. */
export function formatTelefone(raw = '') {
  const digits = String(raw).replace(/\D/g, '').slice(0, 11)
  if (!digits) return ''
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

/** Normaliza URL externa adicionando https:// quando ausente. Retorna null se inválida. */
export function normalizeExternalUrl(raw = '') {
  const trimmed = String(raw).trim()
  if (!trimmed) return ''
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    if (!parsed.hostname.includes('.')) return null
    return parsed.href
  } catch {
    return null
  }
}

/** Remove protocolo e www. para exibir links externos com mais leveza. */
export function formatLinkLabel(url = '') {
  return String(url)
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '')
}

/** Formata data ISO/MySQL em tempo relativo curto em PT-BR ("agora", "há 5 min", "ontem"). */
export function formatRelativeTime(data) {
  if (!data) return ''
  const date = new Date(data)
  if (Number.isNaN(date.getTime())) return ''

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (diffSeconds < 60) return 'agora'

  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) return `há ${diffMinutes} min`

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `há ${diffHours} h`

  const diffDays = Math.floor(diffHours / 24)
  if (diffDays === 1) return 'ontem'
  if (diffDays < 7) return `há ${diffDays} dias`

  return formatDate(data) || ''
}
