import { Bell, CheckCircle2, Clock, UserPlus, XCircle } from 'lucide-react'

const META_BY_TYPE = {
  nova_candidatura: {
    icon: UserPlus,
    iconBg: 'bg-canvas-subtle',
    iconColor: 'text-ink',
    actionLabel: 'Ver candidatos',
  },
  candidatura_aprovada: {
    icon: CheckCircle2,
    iconBg: 'bg-success-bg',
    iconColor: 'text-success',
    actionLabel: 'Ver candidatura',
  },
  candidatura_rejeitada: {
    icon: XCircle,
    iconBg: 'bg-danger-bg',
    iconColor: 'text-danger',
    actionLabel: 'Ver candidatura',
  },
  candidatura_pendente: {
    icon: Clock,
    iconBg: 'bg-warning-bg',
    iconColor: 'text-warning',
    actionLabel: 'Ver candidatura',
  },
}

const DEFAULT_META = {
  icon: Bell,
  iconBg: 'bg-canvas-subtle',
  iconColor: 'text-ink-muted',
  actionLabel: 'Ver detalhes',
}

/** Retorna ícone lucide-react, cores semânticas e rótulo de ação para cada tipo de notificação. */
export function getNotificationMeta(tipo) {
  return META_BY_TYPE[tipo] || DEFAULT_META
}
