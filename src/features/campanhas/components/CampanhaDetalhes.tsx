import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { Card, InfoGrid } from '@/components/common/Card'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/EmptyState'
import { ErroConsulta } from '@/components/common/ErroConsulta'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useToast } from '@/components/common/ToastProvider'
import { btnSecondary, btnSmallDanger, selectClass, tdClass, thClass } from '@/components/common/form'
import { usePermissao } from '@/features/auth/usePermissao'
import { PERMISSOES } from '@/features/auth/perfis'
import { listarGruposLojas } from '@/features/grupos-lojas/services/gruposLojas.service'
import { listarVouchersDaCampanha } from '@/features/vouchers/services/vouchers.service'
import { useCanais, useLojas, useTiposBeneficio } from '@/hooks/useCadastros'
import { getErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDate, formatDateOnly } from '@/lib/utils'
import { tomSituacaoCampanha, tomStatusCampanha, tomStatusVoucher } from '@/lib/status'
import {
  excluirCampanha,
  listarPendencias,
  listarRegras,
  obterCampanha,
  obterDesempenho,
  obterRestricao,
} from '../services/campanhas.service'
import { descreverBeneficio, formatarPercentual } from '../format'
import { campanhaEditavel, campanhaRejeitada, rotuloTipoRegra, type CampanhaRegra } from '../types'
import { EditarCampanhaDialog } from './EditarCampanhaDialog'
import { AcoesStatusCampanha } from './AcoesStatusCampanha'

const PAGE_SIZE = 10
const STATUS_VOUCHER = ['Disponível', 'Utilizado', 'Expirado', 'Cancelado']

function resumoRegra(regra: CampanhaRegra): string {
  if (regra.tipo === 'VALOR_MINIMO') return `Compra de, no mínimo, ${formatCurrency(regra.valor)}`
  if (regra.tipo === 'ITEM_ESPECIFICO') return `${regra.produtoIds.length} produto(s) específico(s)`
  if (regra.tipo === 'CATEGORIA') return `${regra.categoriaIds.length} categoria(s)`
  return regra.descricao ?? ''
}

export default function CampanhaDetalhes() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const { can } = usePermissao()
  const ehAdmin = can(PERMISSOES.campanhasVer)
  const podeEditar = can(PERMISSOES.campanhasEditar)
  const podeExcluir = can(PERMISSOES.campanhasExcluir)
  const podeReenviar = can(PERMISSOES.campanhasEnviarAprovacao)

  const [editando, setEditando] = useState(false)
  const [excluindo, setExcluindo] = useState(false)
  const [statusVoucher, setStatusVoucher] = useState('')
  const [pagina, setPagina] = useState(1)

  const campanhaQuery = useQuery({
    queryKey: ['campanhas', 'detalhe', id],
    queryFn: () => obterCampanha(id),
    enabled: !!id,
  })
  const campanha = campanhaQuery.data

  const regrasQuery = useQuery({
    queryKey: ['campanhas', 'regras', id],
    queryFn: () => listarRegras(id),
    enabled: !!campanha,
  })
  const restricaoQuery = useQuery({
    queryKey: ['campanhas', 'restricao', id],
    queryFn: () => obterRestricao(id),
    enabled: !!campanha,
  })
  const editavel = !!campanha && campanhaEditavel(campanha.status)
  const pendenciasQuery = useQuery({
    queryKey: ['campanhas', 'pendencias', id],
    queryFn: () => listarPendencias(id),
    enabled: editavel,
  })
  const desempenhoQuery = useQuery({
    queryKey: ['campanhas', 'desempenho', id],
    queryFn: () => obterDesempenho(id),
    enabled: !!campanha && ehAdmin,
  })
  const vouchersQuery = useQuery({
    queryKey: ['campanhas', 'vouchers', id, statusVoucher, pagina],
    queryFn: () => listarVouchersDaCampanha(id, statusVoucher, pagina, PAGE_SIZE),
    enabled: !!campanha,
    placeholderData: keepPreviousData,
  })

  // Cadastros auxiliares só para nomes legíveis; são restritos ao administrador na API.
  const tiposQuery = useTiposBeneficio(ehAdmin)
  const lojasQuery = useLojas(ehAdmin)
  const canaisQuery = useCanais(ehAdmin)
  const gruposQuery = useQuery({ queryKey: ['grupos-lojas'], queryFn: listarGruposLojas, enabled: ehAdmin })

  const tipo = tiposQuery.data?.find((t) => t.id === campanha?.tipoBeneficioId)
  const nomes = useMemo(() => {
    const por = (lista: { id: string; nome: string }[] | undefined, ids: string[] | undefined) =>
      (ids ?? []).map((i) => lista?.find((x) => x.id === i)?.nome).filter(Boolean) as string[]
    return {
      lojas: por(lojasQuery.data, campanha?.lojaIds),
      canais: por(canaisQuery.data, campanha?.canalIds),
      grupo: gruposQuery.data?.find((g) => g.id === campanha?.grupoLojasId)?.nome,
    }
  }, [lojasQuery.data, canaisQuery.data, gruposQuery.data, campanha])

  const excluir = useMutation({
    mutationFn: () => excluirCampanha(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['campanhas'] })
      void queryClient.invalidateQueries({ queryKey: ['solicitacoes'] })
      showToast('Campanha excluída com sucesso.')
      navigate('/campanhas')
    },
    onError: (err) => {
      showToast(getErrorMessage(err, 'Não foi possível excluir a campanha.'), 'error')
      setExcluindo(false)
    },
  })

  const voltar = (
    <Link
      to={ehAdmin ? '/campanhas' : '/aprovacao'}
      className="mb-3 inline-flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-800"
    >
      <ArrowLeft size={14} aria-hidden="true" />
      {ehAdmin ? 'Voltar para campanhas' : 'Voltar para a fila de aprovação'}
    </Link>
  )

  if (campanhaQuery.isLoading) return <LoadingState message="Carregando campanha…" />
  if (campanhaQuery.isError || !campanha) {
    return (
      <div className="space-y-4">
        {voltar}
        <Card>
          <ErrorState message={getErrorMessage(campanhaQuery.error, 'Campanha não encontrada.')} />
        </Card>
      </div>
    )
  }

  const restricao = restricaoQuery.data
  const vouchers = vouchersQuery.data
  const totalPaginas = Math.max(1, Math.ceil((vouchers?.total ?? 0) / PAGE_SIZE))
  const pendencias = pendenciasQuery.data ?? []

  return (
    <div className="space-y-6">
      <div>
        {voltar}
        <PageHeader
          title={campanha.nome}
          description={
            <span className="flex flex-wrap items-center gap-2">
              <StatusBadge tom={tomStatusCampanha(campanha.status)}>{campanha.status}</StatusBadge>
              <StatusBadge tom={tomSituacaoCampanha(campanha.situacao)}>{campanha.situacao}</StatusBadge>
            </span>
          }
          action={
            <div className="flex flex-wrap gap-2">
              <AcoesStatusCampanha campanha={campanha} />
              {editavel && (podeEditar || podeExcluir) && (
                <>
                {podeEditar && (
                  <button type="button" onClick={() => setEditando(true)} className={btnSecondary}>
                    <Pencil size={14} aria-hidden="true" />
                    Editar
                  </button>
                )}
                {podeExcluir && (
                  <button type="button" onClick={() => setExcluindo(true)} className={`${btnSmallDanger} px-4 py-2.5 text-sm`}>
                    <Trash2 size={14} aria-hidden="true" />
                    Excluir
                  </button>
                )}
                </>
              )}
            </div>
          }
        />
      </div>

      {campanhaRejeitada(campanha.status) && (
        <div role="status" className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-red-800">
            <AlertTriangle size={16} aria-hidden="true" />
            Campanha rejeitada
          </p>
          <p className="mt-1 text-sm text-red-800">
            {campanha.justificativaRejeicao || 'A análise rejeitou esta campanha.'}
          </p>
          {podeReenviar && (
            <p className="mt-1 text-xs text-red-700">
              Depois de ajustar o que for necessário, use &quot;Reenviar para aprovação&quot;.
            </p>
          )}
        </div>
      )}

      {editavel && pendencias.length > 0 && (
        <div role="status" className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
            <AlertTriangle size={16} aria-hidden="true" />
            Pendências para a aprovação
          </p>
          <ul className="mt-2 list-disc space-y-0.5 pl-6 text-sm text-amber-800">
            {pendencias.map((p, i) => (
              <li key={`${p.codigo}-${i}`}>{p.mensagem}</li>
            ))}
          </ul>
        </div>
      )}

      {ehAdmin && (
        <Card
          title="Desempenho dos vouchers"
          subtitle="Considera todos os vouchers gerados por esta campanha."
          action={
            <Link to={`/campanhas/${id}/desempenho`} className="text-xs font-semibold text-blue-600 hover:text-blue-700">
              Ver desempenho completo
            </Link>
          }
        >
          {desempenhoQuery.isLoading ? (
            <LoadingState message="Carregando desempenho…" />
          ) : desempenhoQuery.isError ? (
            <ErroConsulta
              message={getErrorMessage(desempenhoQuery.error, 'Não foi possível carregar o desempenho.')}
              onRetry={() => void desempenhoQuery.refetch()}
              retrying={desempenhoQuery.isFetching}
            />
          ) : desempenhoQuery.data && desempenhoQuery.data.gerados === 0 ? (
            <p className="text-sm text-slate-400">Nenhum voucher gerado ainda.</p>
          ) : desempenhoQuery.data ? (
            <dl className="grid grid-cols-2 gap-4 md:grid-cols-5">
              {[
                ['Gerados', desempenhoQuery.data.gerados],
                ['Utilizados', desempenhoQuery.data.utilizados],
                ['Expirados', desempenhoQuery.data.expirados],
                ['Clientes contemplados', desempenhoQuery.data.clientesContemplados],
                ['Taxa de utilização', formatarPercentual(desempenhoQuery.data.taxaUtilizacao)],
              ].map(([rotulo, valor]) => (
                <div key={rotulo}>
                  <dt className="text-xs text-slate-400">{rotulo}</dt>
                  <dd className="mt-1 text-2xl font-bold text-slate-900">{valor}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </Card>
      )}

      <Card flush title="Resumo">
        <InfoGrid
          items={[
            { label: 'Benefício', value: descreverBeneficio(tipo, campanha.valorBeneficio) },
            {
              label: 'Desconto máximo',
              value: campanha.valorMaximoDesconto ? formatCurrency(campanha.valorMaximoDesconto) : 'Sem limite',
            },
            { label: 'Vigência', value: `${formatDateOnly(campanha.dataInicio)} a ${formatDateOnly(campanha.dataFim)}` },
            { label: 'Grupo de lojas', value: nomes.grupo ?? '—' },
            {
              label: `Lojas (${campanha.lojaIds.length})`,
              value: nomes.lojas.length ? nomes.lojas.join(', ') : '—',
            },
            {
              label: `Canais (${campanha.canalIds.length})`,
              value: nomes.canais.length ? nomes.canais.join(', ') : '—',
            },
            { label: 'Publicada em', value: formatDate(campanha.dataPublicacao) },
          ]}
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Regras de elegibilidade" subtitle="Todas precisam ser atendidas na compra.">
          {regrasQuery.isLoading ? (
            <LoadingState message="Carregando regras…" />
          ) : regrasQuery.isError ? (
            <ErrorState message={getErrorMessage(regrasQuery.error)} />
          ) : (regrasQuery.data ?? []).length === 0 ? (
            <p className="text-sm text-slate-400">Nenhuma regra cadastrada.</p>
          ) : (
            <ul className="space-y-2">
              {(regrasQuery.data ?? []).map((r) => (
                <li key={r.id} className="rounded-xl bg-slate-50 px-4 py-3">
                  <p className="text-sm font-semibold text-slate-800">{rotuloTipoRegra(r.tipo)}</p>
                  <p className="text-xs text-slate-500">{r.descricao || resumoRegra(r)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Restrições de uso">
          {restricaoQuery.isLoading ? (
            <LoadingState message="Carregando restrições…" />
          ) : restricaoQuery.isError ? (
            <ErrorState message={getErrorMessage(restricaoQuery.error)} />
          ) : !restricao ? (
            <p className="text-sm text-slate-400">Nenhuma restrição cadastrada.</p>
          ) : (
            <dl className="space-y-2 text-sm">
              <Linha rotulo="Valor mínimo" valor={restricao.valorMinimo == null ? '—' : formatCurrency(restricao.valorMinimo)} />
              <Linha rotulo="Limite por cliente" valor={restricao.limiteUsoCliente ?? '—'} />
              <Linha
                rotulo="Validade do voucher"
                valor={`${formatDateOnly(restricao.dataInicioValidade)} a ${formatDateOnly(restricao.dataFimValidade)}`}
              />
              <Linha rotulo="Canais" valor={restricao.canais.map((c) => c.nome).join(', ') || '—'} />
            </dl>
          )}
        </Card>
      </div>

      <Card
        flush
        title="Vouchers da campanha"
        subtitle={`${vouchers?.total ?? 0} ${(vouchers?.total ?? 0) === 1 ? 'voucher' : 'vouchers'}`}
        action={
          <select
            aria-label="Filtrar vouchers por status"
            value={statusVoucher}
            onChange={(e) => {
              setStatusVoucher(e.target.value)
              setPagina(1)
            }}
            className={`${selectClass} w-auto min-w-40 py-1.5`}
          >
            <option value="">Todos os status</option>
            {STATUS_VOUCHER.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        }
      >
        {vouchersQuery.isLoading ? (
          <LoadingState message="Carregando vouchers…" />
        ) : vouchersQuery.isError ? (
          <ErrorState message={getErrorMessage(vouchersQuery.error, 'Não foi possível carregar os vouchers.')} />
        ) : (vouchers?.items ?? []).length === 0 ? (
          <EmptyState
            icon={AlertTriangle}
            title="Nenhum voucher gerado"
            description="Os vouchers são gerados após compras elegíveis na campanha."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className={thClass}>Código</th>
                  <th className={thClass}>Status</th>
                  <th className={thClass}>Gerado em</th>
                  <th className={thClass}>Validade</th>
                  <th className={thClass}>Utilizado em</th>
                </tr>
              </thead>
              <tbody>
                {(vouchers?.items ?? []).map((v) => (
                  <tr key={v.id} className="border-b border-slate-50 last:border-0">
                    <td className={`${tdClass} font-mono text-xs text-slate-800`}>{v.codigo}</td>
                    <td className={tdClass}>
                      <StatusBadge tom={tomStatusVoucher(v.status)}>{v.status}</StatusBadge>
                    </td>
                    <td className={tdClass}>{formatDate(v.dataGeracao)}</td>
                    <td className={tdClass}>{formatDate(v.dataValidade)}</td>
                    <td className={tdClass}>{formatDate(v.dataUtilizacao)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={pagina} totalPages={totalPaginas} onChange={setPagina} />
      </Card>

      {editando && (
        <EditarCampanhaDialog
          open={editando}
          onClose={() => setEditando(false)}
          campanha={campanha}
          unidadeValor={tipo?.unidadeValor}
        />
      )}

      <ConfirmDialog
        open={excluindo}
        title="Excluir campanha"
        message={`Tem certeza que deseja excluir a campanha "${campanha.nome}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        danger
        loading={excluir.isPending}
        onConfirm={() => excluir.mutate()}
        onCancel={() => setExcluindo(false)}
      />
    </div>
  )
}

function Linha({ rotulo, valor }: { rotulo: string; valor: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2 last:border-0">
      <dt className="text-slate-500">{rotulo}</dt>
      <dd className="text-right font-medium text-slate-800">{valor}</dd>
    </div>
  )
}
