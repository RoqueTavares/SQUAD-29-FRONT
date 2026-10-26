import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ClipboardCheck, Eye, Search } from 'lucide-react'
import { usePagination } from '@/hooks/usePagination'
import { FilterBar } from '@/components/common/FilterBar'
import { iniciais } from '@/components/layout/navegacao'
import { getErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useSolicitacoes } from '../hooks/useSolicitacoes'
import { STATUS_SOLICITACAO, type StatusSolicitacao } from '../types'

const PAGE_SIZE = 5
// A fila abre mostrando só o que ainda precisa de decisão do Gestor.
const STATUS_PADRAO: StatusSolicitacao = 'Aguardando análise'

const ESTILO_STATUS: Record<StatusSolicitacao, { badge: string; ponto: string }> = {
  'Aguardando análise': { badge: 'border-blue-200 bg-blue-50 text-blue-700', ponto: 'bg-blue-500' },
  Aprovada: { badge: 'border-green-200 bg-green-50 text-green-700', ponto: 'bg-green-500' },
  Rejeitada: { badge: 'border-red-200 bg-red-50 text-red-700', ponto: 'bg-red-500' },
}

const ESTILO_CONTADOR: Record<StatusSolicitacao, string> = {
  'Aguardando análise': 'bg-blue-100 text-blue-700',
  Aprovada: 'bg-green-100 text-green-700',
  Rejeitada: 'bg-red-100 text-red-700',
}

/**
 * "2026-10-14" ou "2026-10-14T14:30:00Z" (ISO 8601, formato da API) → "14/10/2026".
 * Não passa por Date, para não deslocar o dia pelo fuso.
 */
function formatarData(iso: string) {
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

/** Ids do mock são numéricos ("4" → "#0004"); os da API serão UUID, então mostra só o início. */
function formatarId(id: string) {
  return /^\d+$/.test(id) ? id.padStart(4, '0') : id.slice(0, 8)
}

function LinhaCarregando() {
  return (
    <tr className="border-b border-slate-50">
      {[48, 32, 28, 24, 24, 16].map((largura, i) => (
        <td key={i} className={i === 0 ? 'px-6 py-4' : 'px-4 py-4'}>
          <div className="h-4 animate-pulse rounded bg-slate-100" style={{ width: `${largura * 4}px` }} />
        </td>
      ))}
    </tr>
  )
}

export default function AprovacaoPage() {
  const { data: solicitacoes = [], isLoading, isError, error } = useSolicitacoes()

  const [busca, setBusca] = useState('')
  const [statusRascunho, setStatusRascunho] = useState<string>(STATUS_PADRAO)
  const [filtroStatus, setFiltroStatus] = useState<string>(STATUS_PADRAO)

  const filtradas = solicitacoes.filter((s) => {
    const termo = busca.trim().toLowerCase()
    const matchBusca =
      !termo ||
      s.campanha_nome.toLowerCase().includes(termo) ||
      s.administrador_nome.toLowerCase().includes(termo)
    const matchStatus = !filtroStatus || s.status === filtroStatus
    return matchBusca && matchStatus
  })

  const { page, setPage, totalPages, pageData } = usePagination(filtradas, PAGE_SIZE)

  const temFiltros = Boolean(busca) || statusRascunho !== STATUS_PADRAO

  const aplicarFiltros = () => {
    setFiltroStatus(statusRascunho)
    setPage(1)
  }

  const limparFiltros = () => {
    setBusca('')
    setStatusRascunho(STATUS_PADRAO)
    setFiltroStatus(STATUS_PADRAO)
    setPage(1)
  }

  const filtrarPorStatus = (status: StatusSolicitacao) => {
    setStatusRascunho(status)
    setFiltroStatus(status)
    setPage(1)
  }

  const contagem = (status: StatusSolicitacao) =>
    solicitacoes.filter((s) => s.status === status).length

  const primeiro = filtradas.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const ultimo = Math.min(page * PAGE_SIZE, filtradas.length)

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Fila de aprovação</h1>
        <p className="mt-1 text-sm text-slate-500">
          Revise as solicitações de campanha enviadas pelos administradores.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {STATUS_SOLICITACAO.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => filtrarPorStatus(status)}
            className={cn(
              'flex items-center gap-2.5 rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-600 shadow-sm transition-all hover:border-blue-200',
              filtroStatus === status ? 'border-blue-300 ring-2 ring-blue-500/15' : 'border-slate-200/80'
            )}
          >
            <span
              className={cn(
                'flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-semibold',
                ESTILO_CONTADOR[status]
              )}
            >
              {isLoading || isError ? '–' : contagem(status)}
            </span>
            {status}
          </button>
        ))}
      </div>

      <FilterBar onApply={aplicarFiltros} onClear={limparFiltros} showClear={temFiltros}>
        <div className="relative min-w-48 flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por campanha ou administrador"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <select
          value={statusRascunho}
          onChange={(e) => setStatusRascunho(e.target.value)}
          aria-label="Filtrar por status"
          className="min-w-44 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">Todos os status</option>
          {STATUS_SOLICITACAO.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </FilterBar>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-800">Solicitações</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {isLoading
              ? 'Carregando…'
              : `${filtradas.length} ${filtradas.length === 1 ? 'solicitação encontrada' : 'solicitações encontradas'}`}
          </p>
        </div>

        {isError ? (
          <div className="px-6 py-16 text-center text-sm text-red-500">
            {getErrorMessage(error, 'Não foi possível carregar as solicitações.')}
          </div>
        ) : !isLoading && pageData.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <ClipboardCheck size={36} className="mx-auto mb-3 text-slate-300" />
            {filtroStatus === STATUS_PADRAO && !busca ? (
              <>
                <p className="text-sm font-medium text-slate-500">Nenhuma solicitação pendente</p>
                <p className="mt-1 text-xs text-slate-400">
                  Quando um administrador enviar uma campanha para aprovação, ela aparece aqui.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-slate-500">Nenhuma solicitação encontrada</p>
                <p className="mt-1 text-xs text-slate-400">Tente ajustar a busca ou o filtro de status.</p>
              </>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  {['Campanha', 'Administrador', 'Período', 'Data da solicitação', 'Status'].map(
                    (titulo, i) => (
                      <th
                        key={titulo}
                        className={cn(
                          'py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500',
                          i === 0 ? 'px-6' : 'px-4'
                        )}
                      >
                        {titulo}
                      </th>
                    )
                  )}
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? Array.from({ length: 3 }, (_, i) => <LinhaCarregando key={i} />)
                  : pageData.map((s) => (
                      <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                        <td className="px-6 py-4">
                          <p className="text-sm font-semibold text-slate-800">{s.campanha_nome}</p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            ID #{formatarId(s.campanha_id)}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-semibold text-blue-700">
                              {iniciais(s.administrador_nome)}
                            </span>
                            <span className="text-sm text-slate-700">{s.administrador_nome}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-sm text-slate-700">{formatarData(s.periodo_inicio)}</p>
                          <p className="text-xs text-slate-400">{formatarData(s.periodo_fim)}</p>
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">
                          {formatarData(s.data_solicitacao)}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold',
                              ESTILO_STATUS[s.status].badge
                            )}
                          >
                            <span className={cn('h-1.5 w-1.5 rounded-full', ESTILO_STATUS[s.status].ponto)} />
                            {s.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {s.status === 'Aguardando análise' ? (
                            <Link
                              to={`/aprovacao/${s.id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 transition-all hover:bg-blue-50"
                            >
                              Analisar
                              <ArrowUpRight size={13} />
                            </Link>
                          ) : (
                            // Decididas abrem o detalhe só para leitura, com a decisão e a justificativa.
                            <Link
                              to={`/aprovacao/${s.id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-blue-200 hover:text-blue-600"
                            >
                              <Eye size={13} />
                              Ver detalhes
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && !isError && filtradas.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/40 px-6 py-4">
            <p className="text-xs text-slate-500">
              Exibindo {primeiro}–{ultimo} de {filtradas.length}{' '}
              {filtradas.length === 1 ? 'solicitação' : 'solicitações'}
            </p>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  aria-label="Página anterior"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  ‹
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-all',
                      p === page ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-200'
                    )}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  aria-label="Próxima página"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  ›
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">
        Dados demonstrativos — a lista ainda não vem do backend.
      </p>
    </div>
  )
}
