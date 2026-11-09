import { useState } from 'react'
import { Link } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Clock3, FileCheck2 } from 'lucide-react'
import { Card } from '@/components/common/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { StatusBadge } from '@/components/common/StatusBadge'
import { btnSmallEdit, selectClass } from '@/components/common/form'
import { getErrorMessage } from '@/lib/api-error'
import { formatDateTime } from '@/lib/utils'
import { tomStatusCampanha } from '@/lib/status'
import { listarSolicitacoes } from '../services/solicitacoes.service'
import { STATUS_AGUARDANDO } from '../types'

const PAGE_SIZE = 10
// PENDENTE: valores de status ainda em definição pelo time.
const STATUS_OPCOES = [STATUS_AGUARDANDO, 'Aprovada', 'Rejeitada']

export default function AprovacaoPage() {
  const [status, setStatus] = useState(STATUS_AGUARDANDO)
  const [pagina, setPagina] = useState(1)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['solicitacoes', 'lista', status, pagina],
    queryFn: () => listarSolicitacoes(status, pagina, PAGE_SIZE),
    placeholderData: keepPreviousData,
  })

  const itens = data?.items ?? []
  const total = data?.total ?? 0
  const totalPaginas = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fila de aprovação"
        description="Revise as campanhas enviadas antes de aprová-las ou rejeitá-las."
        action={
          status === STATUS_AGUARDANDO && (
            <span className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700">
              <Clock3 size={16} aria-hidden="true" /> {total} {total === 1 ? 'pendente' : 'pendentes'}
            </span>
          )
        }
      />

      <Card
        flush
        title="Solicitações"
        action={
          <select
            aria-label="Filtrar por status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPagina(1)
            }}
            className={`${selectClass} w-auto min-w-48 py-1.5`}
          >
            {STATUS_OPCOES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        }
      >
        {isLoading ? (
          <LoadingState message="Carregando solicitações…" />
        ) : isError ? (
          <ErrorState message={getErrorMessage(error, 'Não foi possível carregar as solicitações.')} />
        ) : itens.length === 0 ? (
          <EmptyState
            icon={FileCheck2}
            title={status === STATUS_AGUARDANDO ? 'Nenhuma solicitação pendente' : 'Nenhuma solicitação encontrada'}
            description="As campanhas enviadas para aprovação aparecem aqui."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {itens.map((s) => (
              <li
                key={s.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FileCheck2 size={19} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold text-slate-800">
                      {s.nome}
                      <StatusBadge tom={tomStatusCampanha(s.status)}>{s.status}</StatusBadge>
                    </p>
                    {s.descricao && <p className="mt-1 text-sm text-slate-500">{s.descricao}</p>}
                    <p className="mt-1 text-xs text-slate-400">
                      Enviada por {s.administrador.nome} em {formatDateTime(s.dataSolicitacao)}
                    </p>
                  </div>
                </div>
                <Link to={`/aprovacao/${s.id}`} className={`${btnSmallEdit} self-start sm:self-center`}>
                  {s.status === STATUS_AGUARDANDO ? 'Analisar' : 'Ver detalhes'}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={pagina} totalPages={totalPaginas} onChange={setPagina} />
      </Card>
    </div>
  )
}
