import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Eye, Megaphone, Plus } from 'lucide-react'
import { Card } from '@/components/common/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/EmptyState'
import { FilterBar } from '@/components/common/FilterBar'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { StatusBadge } from '@/components/common/StatusBadge'
import { btnPrimary, btnSmallEdit, selectClass, tdClass, thClass } from '@/components/common/form'
import { usePermissao } from '@/features/auth/usePermissao'
import { PERMISSOES } from '@/features/auth/perfis'
import { getErrorMessage } from '@/lib/api-error'
import { formatDateOnly } from '@/lib/utils'
import { tomSituacaoCampanha, tomStatusCampanha } from '@/lib/status'
import { useTiposBeneficio } from '@/hooks/useCadastros'
import { listarCampanhas } from '../services/campanhas.service'
import { formatarValorBeneficio } from '../format'
import { AcoesStatusCampanha } from '../components/AcoesStatusCampanha'

const PAGE_SIZE = 10

// PENDENTE: valores de status ainda em definição pelo time — lista usada só como filtro.
const STATUS_FILTRO = ['Rascunho', 'Aguardando análise', 'Aprovada', 'Rejeitada', 'Ativa', 'Inativa']
const SITUACOES = ['Ativa', 'Agendada', 'Encerrada', 'Inativa']

export default function CampanhasPage() {
  const { can } = usePermissao()
  const ehAdmin = can(PERMISSOES.campanhasVer)
  const podeCriar = can(PERMISSOES.campanhasCriar)

  const [status, setStatus] = useState('')
  const [situacao, setSituacao] = useState('')
  const [pagina, setPagina] = useState(1)

  const { data: tipos = [] } = useTiposBeneficio(ehAdmin)
  const tipoPorId = useMemo(() => new Map(tipos.map((t) => [t.id, t])), [tipos])

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['campanhas', 'lista', pagina, status, situacao],
    queryFn: () => listarCampanhas({ page: pagina, pageSize: PAGE_SIZE, status, situacao }),
    placeholderData: keepPreviousData,
    enabled: ehAdmin,
  })

  const campanhas = data?.items ?? []
  const total = data?.total ?? 0
  const totalPaginas = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const temFiltros = !!status || !!situacao

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campanhas"
        description="Gerencie e acompanhe as campanhas de vouchers cadastradas."
        action={
          podeCriar && (
            <Link to="/campanhas/nova" className={btnPrimary}>
              <Plus size={15} aria-hidden="true" />
              Nova campanha
            </Link>
          )
        }
      />

      {!ehAdmin ? (
        <Card>
          <EmptyState
            icon={Megaphone}
            title="Você não tem permissão para listar campanhas"
            description="Se você analisa campanhas, use a Fila de Aprovação."
          />
          <div className="flex justify-center">
            <Link to="/aprovacao" className={btnPrimary}>
              Abrir fila de aprovação
            </Link>
          </div>
        </Card>
      ) : (
        <>
          <FilterBar
            showClear={temFiltros}
            onClear={() => {
              setStatus('')
              setSituacao('')
              setPagina(1)
            }}
          >
            <select
              aria-label="Filtrar por status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value)
                setPagina(1)
              }}
              className={`${selectClass} w-auto min-w-48`}
            >
              <option value="">Todos os status</option>
              {STATUS_FILTRO.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              aria-label="Filtrar por situação"
              value={situacao}
              onChange={(e) => {
                setSituacao(e.target.value)
                setPagina(1)
              }}
              className={`${selectClass} w-auto min-w-44`}
            >
              <option value="">Todas as situações</option>
              {SITUACOES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </FilterBar>

          <Card
            flush
            title="Campanhas cadastradas"
            subtitle={`${total} ${total === 1 ? 'campanha encontrada' : 'campanhas encontradas'}`}
          >
            {isLoading ? (
              <LoadingState message="Carregando campanhas…" />
            ) : isError ? (
              <ErrorState message={getErrorMessage(error, 'Não foi possível carregar as campanhas.')} />
            ) : campanhas.length === 0 ? (
              <EmptyState
                icon={Megaphone}
                title="Nenhuma campanha encontrada"
                description="Ajuste os filtros ou crie uma nova campanha."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60">
                      <th className={thClass}>Campanha</th>
                      <th className={thClass}>Período</th>
                      <th className={thClass}>Benefício</th>
                      <th className={thClass}>Status</th>
                      <th className={thClass}>Situação</th>
                      <th className={`${thClass} text-right`}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campanhas.map((c) => {
                      const tipo = tipoPorId.get(c.tipoBeneficioId)
                      return (
                        <tr key={c.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                          <td className={tdClass}>
                            <p className="max-w-xs font-semibold text-slate-800">{c.nome}</p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {c.lojaIds.length} {c.lojaIds.length === 1 ? 'loja' : 'lojas'} · {c.canalIds.length}{' '}
                              {c.canalIds.length === 1 ? 'canal' : 'canais'}
                            </p>
                          </td>
                          <td className={`${tdClass} whitespace-nowrap`}>
                            <p>{formatDateOnly(c.dataInicio)}</p>
                            <p className="text-xs text-slate-400">até {formatDateOnly(c.dataFim)}</p>
                          </td>
                          <td className={tdClass}>
                            <StatusBadge tom="info">
                              {tipo ? `${tipo.nome} · ` : ''}
                              {formatarValorBeneficio(tipo, c.valorBeneficio)}
                            </StatusBadge>
                          </td>
                          <td className={tdClass}>
                            <StatusBadge tom={tomStatusCampanha(c.status)}>{c.status}</StatusBadge>
                          </td>
                          <td className={tdClass}>
                            <StatusBadge tom={tomSituacaoCampanha(c.situacao)}>{c.situacao}</StatusBadge>
                          </td>
                          <td className={`${tdClass} text-right`}>
                            <div className="flex flex-wrap justify-end gap-2">
                              <AcoesStatusCampanha campanha={c} compacto />
                              <Link to={`/campanhas/${c.id}`} className={btnSmallEdit}>
                                <Eye size={13} aria-hidden="true" />
                                Visualizar
                              </Link>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <Pagination page={pagina} totalPages={totalPaginas} onChange={setPagina} />
          </Card>
        </>
      )}
    </div>
  )
}
