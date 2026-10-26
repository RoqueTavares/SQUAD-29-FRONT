import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Ticket, TrendingUp, Users } from 'lucide-react'
import { useAppContext } from '@/context/AppContext'
import { DecisaoInfo } from '@/features/aprovacao/components/DecisaoInfo'
import { useSolicitacoes } from '@/features/aprovacao/hooks/useSolicitacoes'
import { StatusSolicitacaoBadge } from '@/features/aprovacao/status'

type CampanhaStatus = 'ativa' | 'agendada' | 'encerrada' | 'aguardando' | 'rascunho'

const STATUS_CONFIG: Record<CampanhaStatus, { label: string; cls: string; dot: string }> = {
  ativa:      { label: 'Ativa',              cls: 'bg-green-50 text-green-700 border-green-200',   dot: 'bg-green-500' },
  agendada:   { label: 'Agendada',           cls: 'bg-amber-50 text-amber-700 border-amber-200',   dot: 'bg-amber-400' },
  encerrada:  { label: 'Encerrada',          cls: 'bg-slate-100 text-slate-500 border-slate-200',  dot: 'bg-slate-400' },
  aguardando: { label: 'Aguardando análise', cls: 'bg-blue-50 text-blue-700 border-blue-200',      dot: 'bg-blue-400' },
  rascunho:   { label: 'Rascunho',           cls: 'bg-slate-50 text-slate-400 border-slate-200',   dot: 'bg-slate-300' },
}

function StatusBadge({ status }: { status: CampanhaStatus }) {
  const cfg = STATUS_CONFIG[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${cfg.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}

export default function CampanhaDetalhes() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const { campanhas } = useAppContext()
  const { data: solicitacoes = [] } = useSolicitacoes()

  const campanha = campanhas.find(c => c.id === parseInt(id || '0'))
  // F13: solicitação de aprovação ligada a esta campanha (mesmo critério da lista de campanhas).
  const solicitacao = campanha
    ? solicitacoes
        .filter(s => s.campanha_id === String(campanha.id))
        .sort((a, b) => b.data_solicitacao.localeCompare(a.data_solicitacao))[0]
    : undefined

  if (!campanha) {
    return (
      <div className="flex min-h-full items-center justify-center p-8">
        <div className="text-center">
          <p className="text-lg font-medium text-slate-800">Campanha não encontrada</p>
          <button
            onClick={() => navigate('/campanhas')}
            className="mt-4 text-blue-600 hover:text-blue-700"
          >
            Voltar para campanhas
          </button>
        </div>
      </div>
    )
  }

  const pct = campanha.vouchersTotal > 0 ? Math.round((campanha.vouchersUsados / campanha.vouchersTotal) * 100) : 0

  return (
    <div className="px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/campanhas')}
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 mb-4 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para campanhas
        </button>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{campanha.nome}</h1>
            <p className="mt-1 text-sm text-slate-500">ID #{String(campanha.id).padStart(4, '0')}</p>
          </div>
          <StatusBadge status={campanha.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informações principais */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card de benefício */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Benefício da campanha</h2>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 bg-[#CBE1FF] rounded-xl flex items-center justify-center">
                <Ticket className="h-8 w-8 text-[#155DFC]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#0F172A]">{campanha.beneficio}</p>
                <p className="text-sm text-[#475569] mt-1">Benefício oferecido aos clientes</p>
              </div>
            </div>
          </div>

          {/* Card de período */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Período de vigência</h2>
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Início</p>
                  <p className="text-sm font-medium text-slate-800">{campanha.inicio}</p>
                </div>
              </div>
              <div className="h-px flex-1 bg-slate-200" />
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Término</p>
                  <p className="text-sm font-medium text-slate-800">{campanha.fim}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card de vouchers */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Vouchers</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Vouchers emitidos</span>
                <span className="text-sm font-medium text-slate-800">{campanha.vouchersTotal.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Vouchers utilizados</span>
                <span className="text-sm font-medium text-slate-800">{campanha.vouchersUsados.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Vouchers disponíveis</span>
                <span className="text-sm font-medium text-slate-800">{(campanha.vouchersTotal - campanha.vouchersUsados).toLocaleString()}</span>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-500">Taxa de utilização</span>
                  <span className="text-sm font-semibold text-[#155DFC]">{pct}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#155DFC] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card lateral */}
        <div className="space-y-6">
          {/* Status */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Status atual</h2>
            <div className="flex items-center gap-3">
              <StatusBadge status={campanha.status} />
            </div>
            <p className="mt-3 text-sm text-slate-500">
              {campanha.status === 'ativa' && 'Campanha está ativa e aceitando novos vouchers.'}
              {campanha.status === 'agendada' && 'Campanha agendada para iniciar na data definida.'}
              {campanha.status === 'encerrada' && 'Campanha encerrada e não aceita mais vouchers.'}
              {campanha.status === 'aguardando' && 'Campanha aguardando aprovação do gestor.'}
              {campanha.status === 'rascunho' &&
                (solicitacao?.status === 'Rejeitada'
                  ? 'A solicitação de aprovação desta campanha foi rejeitada; veja o motivo ao lado.'
                  : 'Campanha em rascunho, ainda não enviada para aprovação.')}
            </p>
          </div>

          {/* F13: resultado da decisão do Gestor sobre a solicitação desta campanha. */}
          {solicitacao && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Solicitação de aprovação</h2>
              <div className="flex items-center gap-3 mb-1">
                <StatusSolicitacaoBadge status={solicitacao.status} />
              </div>
              {solicitacao.status === 'Aguardando análise' ? (
                <p className="mt-3 text-sm text-slate-500">Aguardando decisão do gestor.</p>
              ) : (
                <div className="mt-4">
                  <DecisaoInfo status={solicitacao.status} analise={solicitacao.analise} />
                </div>
              )}
            </div>
          )}

          {/* Métricas rápidas */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Métricas</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-[#CBE1FF] rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-[#155DFC]" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Taxa de uso</p>
                  <p className="text-sm font-semibold text-slate-800">{pct}%</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-[#CBE1FF] rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-[#155DFC]" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Vouchers restantes</p>
                  <p className="text-sm font-semibold text-slate-800">{(campanha.vouchersTotal - campanha.vouchersUsados).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
