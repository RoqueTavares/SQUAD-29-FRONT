import { useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { usePagination } from '@/hooks/usePagination'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { FilterBar } from '@/components/common/FilterBar'
import { ScreenState } from '@/components/common/ScreenState'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useBandeiras, useLojas, useRemoverLoja } from '@/hooks/useCadastros'
import { STATUS_LOJA_SUGERIDOS, type Loja } from '../types'
import { LojaFormDialog } from '../components/LojaFormDialog'

const PAGE_SIZE = 5

export default function LojasPage() {
  const { data: lojas = [], isLoading, isFetching, isError, error, refetch } = useLojas()
  const { data: bandeiras = [] } = useBandeiras()
  const removerLoja = useRemoverLoja()
  const { showToast } = useToast()

  const [busca, setBusca] = useState('')
  const [statusRascunho, setStatusRascunho] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('')
  const [lojaEmEdicao, setLojaEmEdicao] = useState<Loja | null>(null)
  const [dialogAberto, setDialogAberto] = useState(false)
  const [lojaParaRemover, setLojaParaRemover] = useState<Loja | null>(null)

  const filtradas = lojas.filter((loja) => {
    const buscaLower = busca.trim().toLowerCase()
    const matchBusca = !buscaLower || loja.nome.toLowerCase().includes(buscaLower)
    const matchStatus = !filtroStatus || loja.status === filtroStatus
    return matchBusca && matchStatus
  })

  const { page, setPage, totalPages, pageData } = usePagination(filtradas, PAGE_SIZE)

  const temFiltros = Boolean(busca || statusRascunho)

  const aplicarFiltros = () => {
    setFiltroStatus(statusRascunho)
    setPage(1)
  }

  const limparFiltros = () => {
    setBusca('')
    setStatusRascunho('')
    setFiltroStatus('')
    setPage(1)
  }

  const abrirNovaLoja = () => {
    setLojaEmEdicao(null)
    setDialogAberto(true)
  }

  const abrirEdicao = (loja: Loja) => {
    setLojaEmEdicao(loja)
    setDialogAberto(true)
  }

  const confirmarRemocao = async () => {
    if (!lojaParaRemover) return
    try {
      await removerLoja.mutateAsync(lojaParaRemover.id)
      showToast('Loja removida com sucesso.')
      setLojaParaRemover(null)
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    }
  }

  const nomeGrupo = (grupoId: string) =>
    bandeiras.find((bandeira) => bandeira.id === grupoId)?.nome ?? '—'

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Lojas</h1>
          <p className="mt-1 text-sm text-slate-400">
            Cadastre e gerencie as lojas que participam das campanhas.
          </p>
        </div>
        <button
          type="button"
          onClick={abrirNovaLoja}
          className="flex flex-shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700"
        >
          <Plus size={15} />
          Nova loja
        </button>
      </div>

      <FilterBar onApply={aplicarFiltros} onClear={limparFiltros} showClear={temFiltros}>
        <div className="relative min-w-48 flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Buscar loja"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <select
          value={statusRascunho}
          onChange={(e) => setStatusRascunho(e.target.value)}
          className="min-w-36 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">Todos os status</option>
          {STATUS_LOJA_SUGERIDOS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </FilterBar>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Lojas cadastradas</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {filtradas.length} {filtradas.length === 1 ? 'loja encontrada' : 'lojas encontradas'}
            </p>
          </div>
        </div>

        {isLoading ? (
          <ScreenState type="loading" title="Carregando lojas…" />
        ) : isError ? (
          <ScreenState
            type="error"
            title="Não foi possível carregar as lojas"
            description={getErrorMessage(error)}
            onRetry={() => void refetch()}
            retrying={isFetching}
          />
        ) : pageData.length === 0 ? (
          <ScreenState
            type="empty"
            title="Nenhuma loja encontrada"
            description="Tente ajustar os filtros ou cadastrar uma nova loja."
          />
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Loja
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Bandeira
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  CNPJ
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {pageData.map((loja) => (
                <tr key={loja.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-900">{loja.nome}</td>
                  <td className="px-4 py-4 text-sm text-slate-900">{nomeGrupo(loja.grupo_lojas_id)}</td>
                  <td className="px-4 py-4 text-sm text-slate-900">{loja.cnpj ?? '—'}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        loja.status === 'Ativo'
                          ? 'border-green-200 bg-green-50 text-green-700'
                          : 'border-slate-200 bg-slate-100 text-slate-400'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${loja.status === 'Ativo' ? 'bg-green-500' : 'bg-slate-400'}`}
                      />
                      {loja.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(loja)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-900 transition-all hover:border-blue-200 hover:text-blue-600"
                      >
                        <Pencil size={13} />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setLojaParaRemover(loja)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-900 transition-all hover:border-red-200 hover:text-red-600"
                      >
                        <Trash2 size={13} />
                        Remover
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/40 px-6 py-4">
            <p className="text-xs text-slate-400">
              Página {page} de {totalPages}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                    p === page ? 'bg-blue-600 text-white' : 'text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>

      <LojaFormDialog open={dialogAberto} onClose={() => setDialogAberto(false)} loja={lojaEmEdicao} />

      <ConfirmDialog
        open={!!lojaParaRemover}
        title="Remover loja"
        message={`Tem certeza que deseja remover a loja "${lojaParaRemover?.nome}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Remover"
        danger
        loading={removerLoja.isPending}
        onConfirm={confirmarRemocao}
        onCancel={() => setLojaParaRemover(null)}
      />
    </div>
  )
}
