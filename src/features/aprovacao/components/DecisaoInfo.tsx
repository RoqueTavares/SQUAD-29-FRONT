import { formatDateOnly } from '@/lib/utils'
import type { SolicitacaoListaItem } from '../types'

interface DecisaoInfoProps {
  status: SolicitacaoListaItem['status']
  analise: SolicitacaoListaItem['analise']
}

/**
 * Resultado da decisão do Gestor (quem decidiu, quando e, se rejeitada, a justificativa).
 * Usado no detalhe só-leitura do Gestor (ManagerReviewPage) e no detalhe/lista do Administrador (F13).
 */
export function DecisaoInfo({ status, analise }: DecisaoInfoProps) {
  if (status === 'Aguardando análise' || !analise) return null

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-4 py-1">
        <p className="w-48 flex-shrink-0 text-sm text-slate-500">Analisada por</p>
        <p className="text-sm font-medium text-slate-800">{analise.gestor_nome}</p>
      </div>
      <div className="flex items-start gap-4 py-1">
        <p className="w-48 flex-shrink-0 text-sm text-slate-500">Data da decisão</p>
        <p className="text-sm font-medium text-slate-800">{formatDateOnly(analise.data_decisao)}</p>
      </div>
      {status === 'Rejeitada' && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3">
          <p className="mb-1 text-xs font-semibold text-red-700">Justificativa da rejeição</p>
          <p className="whitespace-pre-line text-sm text-red-800">
            {analise.justificativa || 'Nenhuma justificativa registrada.'}
          </p>
        </div>
      )}
    </div>
  )
}
