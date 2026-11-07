import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, BarChart3, Calendar, Flag, Pencil, Power, PowerOff, Store, Ticket, TrendingUp, Users } from 'lucide-react'
import { useToast } from '@/components/common/ToastProvider'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { ScreenState } from '@/components/common/ScreenState'
import { getErrorMessage } from '@/lib/api-error'
import { formatDateOnly } from '@/lib/utils'
import { useBandeiras, useLojas } from '@/hooks/useCadastros'
import { DecisaoInfo } from '@/features/aprovacao/components/DecisaoInfo'
import { useSolicitacoes } from '@/features/aprovacao/hooks/useSolicitacoes'
import { StatusSolicitacaoBadge } from '@/features/aprovacao/status'
import { useAlterarStatusCampanha, useCampanha } from '../hooks/useCampanhas'
import { RestricoesTab } from './RestricoesTab'
import { VouchersDaCampanha } from './VouchersDaCampanha'
import { STATUS_CAMPANHA_EDITAVEL, type StatusCampanha } from '../types'

type Aba = 'informacoes' | 'restricoes'

const STATUS_CONFIG: Record<StatusCampanha, { label: string; cls: string; dot: string }> = {
  Rascunho: { label: 'Rascunho', cls: 'bg-slate-50 text-slate-400 border-slate-200', dot: 'bg-slate-300' },
  'Aguardando análise': { label: 'Aguardando análise', cls: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-400' },
  Aprovada: { label: 'Aprovada', cls: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-500' },
  Rejeitada: { label: 'Rejeitada', cls: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-400' },
  Ativa: { label: 'Ativa', cls: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-500' },
  Inativa: { label: 'Inativa', cls: 'bg-slate-100 text-slate-400 border-slate-200', dot: 'bg-slate-400' },
}

function StatusBadge({ status }: { status: StatusCampanha }) {
  const cfg = STATUS_CONFIG[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${cfg.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}

const DESCRICAO_STATUS: Record<StatusCampanha, string> = {
  Rascunho: 'Campanha em rascunho, ainda não enviada para aprovação.',
  'Aguardando análise': 'Campanha aguardando aprovação do gestor.',
  Aprovada: 'Solicitação aprovada; a campanha será publicada em seguida.',
  Rejeitada: 'A solicitação de aprovação desta campanha foi rejeitada; veja o motivo ao lado.',
  Ativa: 'Campanha está ativa e aceitando novos vouchers.',
  Inativa: 'Campanha inativa — não gera nem aceita vouchers no momento.',
}

export default function CampanhaDetalhes() {
  const navigate = useNavigate()
  const { id = '' } = useParams<{ id: string }>()
  const { data: campanha, isLoading, isError, error, refetch } = useCampanha(id)
  const { data: solicitacoes = [] } = useSolicitacoes()
  const { data: bandeiras = [] } = useBandeiras()
  const { data: lojas = [] } = useLojas()
  const alterarStatus = useAlterarStatusCampanha(id)
  const { showToast } = useToast()
  const [confirmacaoStatus, setConfirmacaoStatus] = useState<'Ativa' | 'Inativa' | null>(null)
  const [aba, setAba] = useState<Aba>('informacoes')
  const [editandoRestricoes, setEditandoRestricoes] = useState(false)

  const solicitacao = campanha
    ? solicitacoes
        .filter((s) => s.campanha_id === campanha.id)
        .sort((a, b) => b.data_solicitacao.localeCompare(a.data_solicitacao))[0]
    : undefined

  if (isLoading) {
    return (
      <ScreenState type="loading" title="Carregando campanha…" />
    )
  }

  if (isError) {
    return (
      <ScreenState
        type="error"
        title="Não foi possível carregar a campanha"
        description={getErrorMessage(error)}
        onRetry={() => void refetch()}
      />
    )
  }

  if (!campanha) {
    return (
      <ScreenState
        type="empty"
        title="Campanha não encontrada"
        action={
          <button
            type="button"
            onClick={() => navigate('/campanhas')}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Voltar para campanhas
          </button>
        }
      />
    )
  }

  const pct = campanha.vouchers_total > 0 ? Math.round((campanha.vouchers_usados / campanha.vouchers_total) * 100) : 0
  const nomeBandeira = bandeiras.find((bandeira) => bandeira.id === campanha.grupo_lojas_id)?.nome ?? '—'
  const nomesLojas = lojas.filter((loja) => campanha.loja_ids.includes(loja.id)).map((loja) => loja.nome)

  const handleEditar = () => {
    setAba('restricoes')
    setEditandoRestricoes(true)
  }

  const handleConfirmarAlteracaoStatus = async () => {
    if (!confirmacaoStatus) return
    try {
      await alterarStatus.mutateAsync(confirmacaoStatus)
      showToast(
        confirmacaoStatus === 'Ativa' ? 'Campanha ativada com sucesso.' : 'Campanha inativada com sucesso.'
      )
      setConfirmacaoStatus(null)
    } catch {
      showToast('Não foi possível alterar o status da campanha.', 'error')
    }
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/campanhas')}
          className="flex items-center gap-2 text-sm text-slate-900 hover:text-slate-900 mb-4 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para campanhas
        </button>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start sm:gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{campanha.nome}</h1>
            <p className="mt-1 text-sm text-slate-400">ID #{campanha.id.padStart(4, '0')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:flex-shrink-0 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate(`/campanhas/${campanha.id}/desempenho`)}
              className="flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 transition-all hover:bg-blue-50"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Desempenho
            </button>
            <StatusBadge status={campanha.status} />
            {STATUS_CAMPANHA_EDITAVEL.includes(campanha.status) && !editandoRestricoes && (
              <button
                type="button"
                onClick={handleEditar}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-900 transition-all hover:border-blue-200 hover:text-blue-600"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </button>
            )}
            {(campanha.status === 'Ativa' || campanha.status === 'Inativa') && (
              <button
                type="button"
                onClick={() => setConfirmacaoStatus(campanha.status === 'Ativa' ? 'Inativa' : 'Ativa')}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                  campanha.status === 'Ativa'
                    ? 'border-red-200 text-red-600 hover:bg-red-50'
                    : 'border-green-200 text-green-600 hover:bg-green-50'
                }`}
              >
                {campanha.status === 'Ativa' ? (
                  <PowerOff className="h-3.5 w-3.5" />
                ) : (
                  <Power className="h-3.5 w-3.5" />
                )}
                {campanha.status === 'Ativa' ? 'Inativar' : 'Ativar'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* F14: abas da campanha — Restrições entra ao lado de Informações. */}
      <div className="mb-6 flex items-center gap-1 border-b border-slate-200">
        {(
          [
            ['informacoes', 'Informações'],
            ['restricoes', 'Restrições'],
          ] as const
        ).map(([valor, rotulo]) => (
          <button
            key={valor}
            type="button"
            onClick={() => setAba(valor)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              aba === valor
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-400 hover:text-slate-900'
            }`}
          >
            {rotulo}
          </button>
        ))}
      </div>

      {aba === 'restricoes' && (
        <RestricoesTab
          campanhaId={campanha.id}
          editavel={STATUS_CAMPANHA_EDITAVEL.includes(campanha.status)}
          editando={editandoRestricoes}
          onCancelar={() => setEditandoRestricoes(false)}
          onSalvo={() => setEditandoRestricoes(false)}
        />
      )}

      {aba === 'informacoes' && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informações principais */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card de benefício */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Benefício da campanha</h2>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 bg-[#CBE1FF] rounded-xl flex items-center justify-center">
                <Ticket className="h-8 w-8 text-[#2563EB]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#0F172A]">{campanha.beneficio}</p>
                <p className="text-sm text-[#94A3B8] mt-1">Benefício oferecido aos clientes</p>
              </div>
            </div>
          </div>

          {/* Card de período */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Período de vigência</h2>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Início</p>
                  <p className="text-sm font-medium text-slate-900">{formatDateOnly(campanha.data_inicio)}</p>
                </div>
              </div>
              <div className="hidden h-px flex-1 bg-slate-200 sm:block" />
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Término</p>
                  <p className="text-sm font-medium text-slate-900">{formatDateOnly(campanha.data_fim)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card de vouchers */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Vouchers</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Vouchers emitidos</span>
                <span className="text-sm font-medium text-slate-900">{campanha.vouchers_total.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Vouchers utilizados</span>
                <span className="text-sm font-medium text-slate-900">{campanha.vouchers_usados.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Vouchers disponíveis</span>
                <span className="text-sm font-medium text-slate-900">
                  {(campanha.vouchers_total - campanha.vouchers_usados).toLocaleString()}
                </span>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Taxa de utilização</span>
                  <span className="text-sm font-semibold text-[#2563EB]">{pct}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2563EB] rounded-full transition-all"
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
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Status atual</h2>
            <div className="flex items-center gap-3">
              <StatusBadge status={campanha.status} />
            </div>
            <p className="mt-3 text-sm text-slate-400">{DESCRICAO_STATUS[campanha.status]}</p>
          </div>

          {/* F22: bandeira (grupo de lojas) e lojas participantes da campanha. */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Bandeira e lojas</h2>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <Flag className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Bandeira</p>
                <p className="text-sm font-medium text-slate-800">{nomeBandeira}</p>
              </div>
            </div>
            <div className="mt-4">
              <p className="mb-2 flex items-center gap-1.5 text-sm text-slate-500">
                <Store className="h-4 w-4" />
                Lojas participantes
              </p>
              {nomesLojas.length === 0 ? (
                <p className="text-sm text-slate-400">Nenhuma loja associada.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {nomesLojas.map((nome) => (
                    <span
                      key={nome}
                      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600"
                    >
                      {nome}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* F13: resultado da decisão do Gestor sobre a solicitação desta campanha. */}
          {solicitacao && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Solicitação de aprovação</h2>
              <div className="flex items-center gap-3 mb-1">
                <StatusSolicitacaoBadge status={solicitacao.status} />
              </div>
              {solicitacao.status === 'Aguardando análise' ? (
                <p className="mt-3 text-sm text-slate-400">Aguardando decisão do gestor.</p>
              ) : (
                <div className="mt-4">
                  <DecisaoInfo status={solicitacao.status} analise={solicitacao.analise} />
                </div>
              )}
            </div>
          )}

          {/* Métricas rápidas */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Métricas</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-[#CBE1FF] rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-[#2563EB]" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Taxa de uso</p>
                  <p className="text-sm font-semibold text-slate-900">{pct}%</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-[#CBE1FF] rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-[#2563EB]" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Vouchers restantes</p>
                  <p className="text-sm font-semibold text-slate-900">
                    {(campanha.vouchers_total - campanha.vouchers_usados).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {aba === 'informacoes' && <VouchersDaCampanha campanhaId={campanha.id} campanhaNome={campanha.nome} />}

      <ConfirmDialog
        open={confirmacaoStatus !== null}
        title={confirmacaoStatus === 'Ativa' ? 'Ativar campanha' : 'Inativar campanha'}
        message={
          confirmacaoStatus === 'Ativa'
            ? `A campanha "${campanha.nome}" voltará a gerar e aceitar vouchers. Deseja continuar?`
            : `A campanha "${campanha.nome}" deixará de gerar e aceitar vouchers. Deseja continuar?`
        }
        confirmLabel={confirmacaoStatus === 'Ativa' ? 'Ativar' : 'Inativar'}
        danger={confirmacaoStatus === 'Inativa'}
        loading={alterarStatus.isPending}
        onConfirm={handleConfirmarAlteracaoStatus}
        onCancel={() => setConfirmacaoStatus(null)}
      />
    </div>
  )
}
