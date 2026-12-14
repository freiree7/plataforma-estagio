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
