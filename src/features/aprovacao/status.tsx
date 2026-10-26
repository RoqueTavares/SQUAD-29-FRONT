import { cn } from '@/lib/utils'
import type { StatusSolicitacao } from './types'

export const ESTILO_STATUS_SOLICITACAO: Record<StatusSolicitacao, { badge: string; ponto: string }> = {
  'Aguardando análise': { badge: 'border-blue-200 bg-blue-50 text-blue-700', ponto: 'bg-blue-500' },
  Aprovada: { badge: 'border-green-200 bg-green-50 text-green-700', ponto: 'bg-green-500' },
  Rejeitada: { badge: 'border-red-200 bg-red-50 text-red-700', ponto: 'bg-red-500' },
}

/** Badge de status da solicitação (Aguardando análise/Aprovada/Rejeitada), usado pela fila do Gestor e pela visão do Administrador (F13). */
export function StatusSolicitacaoBadge({ status }: { status: StatusSolicitacao }) {
  const estilo = ESTILO_STATUS_SOLICITACAO[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold',
        estilo.badge
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', estilo.ponto)} />
      {status}
    </span>
  )
}
