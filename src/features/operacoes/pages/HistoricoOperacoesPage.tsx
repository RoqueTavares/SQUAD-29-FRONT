import { useMemo, useState, type FormEvent } from 'react'
import { History, RotateCcw } from 'lucide-react'
import { ScreenState } from '@/components/common/ScreenState'
import { useOperacoes } from '../hooks/useOperacoes'
import { filtrarEOrdenarOperacoes } from '../services/filtrarOperacoes'
import type { FiltrosOperacoes } from '../types'

const PAGE_SIZE = 10
const FILTROS_VAZIOS: FiltrosOperacoes = {
  entidade: '',
  tipo: '',
  dataInicio: '',
  dataFim: '',
}

function dataHora(valor: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(valor))
}

export default function HistoricoOperacoesPage() {
  const { data: operacoes = [], isLoading, isFetching, isError, error, refetch } = useOperacoes()
  const [rascunho, setRascunho] = useState(FILTROS_VAZIOS)
  const [filtros, setFiltros] = useState(FILTROS_VAZIOS)
  const [pagina, setPagina] = useState(1)

  const entidades = useMemo(
    () => [...new Set(operacoes.map((operacao) => operacao.entidade))].sort((a, b) => a.localeCompare(b)),
    [operacoes]
  )
  const tipos = useMemo(
    () => [...new Set(operacoes.map((operacao) => operacao.operacao))].sort((a, b) => a.localeCompare(b)),
    [operacoes]
  )
  const filtradas = useMemo(
    () => filtrarEOrdenarOperacoes(operacoes, filtros),
    [operacoes, filtros]
  )
  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / PAGE_SIZE))
  const itensPagina = filtradas.slice((pagina - 1) * PAGE_SIZE, pagina * PAGE_SIZE)

  const aplicarFiltros = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFiltros(rascunho)
    setPagina(1)
  }

  const limparFiltros = () => {
    setRascunho(FILTROS_VAZIOS)
    setFiltros(FILTROS_VAZIOS)
    setPagina(1)
  }

  if (isLoading) {
    return <ScreenState type="loading" title="Carregando histórico de operações…" />
  }

  if (isError) {
    return (
      <ScreenState
        type="error"
        title="Não foi possível carregar o histórico de operações"
        description={error instanceof Error ? error.message : 'Tente novamente em instantes.'}
        onRetry={() => void refetch()}
        retrying={isFetching}
      />
    )
  }

  return (
    <div className="space-y-5">
      <header>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#CBE1FF] text-[#2563EB]">
            <History className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              Histórico de operações
            </h1>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Consulte as operações registradas, da mais recente à mais antiga.
            </p>
          </div>
        </div>
      </header>

      <form
        onSubmit={aplicarFiltros}
        className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
      >
        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-900">
          Entidade
          <select
            value={rascunho.entidade}
            onChange={(event) => setRascunho({ ...rascunho, entidade: event.target.value })}
            className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">Todas</option>
            {entidades.map((entidade) => (
              <option key={entidade} value={entidade}>
                {entidade}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-900">
          Tipo de operação
          <select
            value={rascunho.tipo}
            onChange={(event) => setRascunho({ ...rascunho, tipo: event.target.value })}
            className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">Todos</option>
            {tipos.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-900">
          De
          <input
            type="date"
            value={rascunho.dataInicio}
            max={rascunho.dataFim || undefined}
            onChange={(event) => setRascunho({ ...rascunho, dataInicio: event.target.value })}
            className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-900">
          Até
          <input
            type="date"
            value={rascunho.dataFim}
            min={rascunho.dataInicio || undefined}
            onChange={(event) => setRascunho({ ...rascunho, dataFim: event.target.value })}
            className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </label>

        <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-1">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Filtrar
          </button>
          <button
            type="button"
            onClick={limparFiltros}
            aria-label="Limpar filtros"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-[#0F172A]">Operações registradas</h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            {filtradas.length} {filtradas.length === 1 ? 'operação' : 'operações'}
          </p>
        </div>

        {filtradas.length === 0 ? (
          <ScreenState
            type="empty"
            title={operacoes.length === 0 ? 'Nenhuma operação registrada' : 'Nenhuma operação encontrada'}
            description={
              operacoes.length === 0
                ? 'As operações do sistema aparecerão aqui quando forem registradas.'
                : 'Tente alterar ou limpar os filtros.'
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    {['Data e hora', 'Tipo', 'Entidade', 'Responsável'].map((coluna) => (
                      <th
                        key={coluna}
                        scope="col"
                        className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-900"
                      >
                        {coluna}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {itensPagina.map((operacao) => (
                    <tr key={operacao.id} className="transition-colors hover:bg-blue-50/40">
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-900">
                        {dataHora(operacao.data_operacao)}
                      </td>
                      <td className="px-5 py-4 text-sm font-medium text-slate-900">
                        {operacao.operacao}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-900">
                        <span className="font-medium">{operacao.entidade}</span>
                        {operacao.entidade_id && (
                          <span className="ml-1 text-slate-400">#{operacao.entidade_id}</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-900">
                        {operacao.responsavel ?? 'Não informado'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPaginas > 1 && (
              <nav
                aria-label="Paginação do histórico de operações"
                className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-xs text-[#94A3B8]">
                  Exibindo {(pagina - 1) * PAGE_SIZE + 1}–
                  {Math.min(pagina * PAGE_SIZE, filtradas.length)} de {filtradas.length}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagina === 1}
                    onClick={() => setPagina((atual) => atual - 1)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Anterior
                  </button>
                  <span className="min-w-20 text-center text-sm text-slate-900">
                    Página {pagina} de {totalPaginas}
                  </span>
                  <button
                    type="button"
                    disabled={pagina === totalPaginas}
                    onClick={() => setPagina((atual) => atual + 1)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Próxima
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  )
}
