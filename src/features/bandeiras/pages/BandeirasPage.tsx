import { useState } from 'react'
import { Flag, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { usePagination } from '@/hooks/usePagination'
import { useSortable } from '@/hooks/useSortable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { FilterBar } from '@/components/common/FilterBar'
import { SortableHeader } from '@/components/common/SortableHeader'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import { useBandeiras, useRemoverBandeira } from '@/hooks/useCadastros'
import type { Bandeira } from '../types'
import { BandeiraFormDialog } from '../components/BandeiraFormDialog'

const PAGE_SIZE = 5

type ColunaOrdenavel = 'nome' | 'criado_em'

export default function BandeirasPage() {
  const { data: bandeiras = [], isLoading, isError, error } = useBandeiras()
  const removerBandeira = useRemoverBandeira()
  const { showToast } = useToast()

  const [busca, setBusca] = useState('')
  const [bandeiraEmEdicao, setBandeiraEmEdicao] = useState<Bandeira | null>(null)
  const [dialogAberto, setDialogAberto] = useState(false)
  const [bandeiraParaRemover, setBandeiraParaRemover] = useState<Bandeira | null>(null)

  const filtradas = bandeiras.filter((bandeira) => {
    const buscaLower = busca.trim().toLowerCase()
    return !buscaLower || bandeira.nome.toLowerCase().includes(buscaLower)
  })

  const { sorted, sortKey, direction, toggleSort } = useSortable<Bandeira, ColunaOrdenavel>(
    filtradas,
    (bandeira, key) => bandeira[key] ?? ''
  )

  const { page, setPage, totalPages, pageData } = usePagination(sorted, PAGE_SIZE)

  const temFiltros = Boolean(busca)

  const aplicarFiltros = () => setPage(1)

  const limparFiltros = () => {
    setBusca('')
    setPage(1)
  }

  const abrirNovaBandeira = () => {
    setBandeiraEmEdicao(null)
    setDialogAberto(true)
  }

  const abrirEdicao = (bandeira: Bandeira) => {
    setBandeiraEmEdicao(bandeira)
    setDialogAberto(true)
  }

  const confirmarRemocao = async () => {
    if (!bandeiraParaRemover) return
    try {
      await removerBandeira.mutateAsync(bandeiraParaRemover.id)
      showToast('Bandeira removida com sucesso.')
      setBandeiraParaRemover(null)
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Bandeiras</h1>
          <p className="mt-1 text-sm text-slate-500">
            Cadastre as bandeiras (grupos de lojas) usadas para segmentar as campanhas.
          </p>
        </div>
        <button
          type="button"
          onClick={abrirNovaBandeira}
          className="flex flex-shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700"
        >
          <Plus size={15} />
          Nova bandeira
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
            placeholder="Buscar bandeira"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </FilterBar>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Bandeiras cadastradas</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {filtradas.length} {filtradas.length === 1 ? 'bandeira encontrada' : 'bandeiras encontradas'}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="px-6 py-16 text-center text-sm text-slate-400">Carregando bandeiras…</div>
        ) : isError ? (
          <div className="px-6 py-16 text-center text-sm text-red-500">
            {getErrorMessage(error, 'Não foi possível carregar as bandeiras.')}
          </div>
        ) : pageData.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Flag size={36} className="mx-auto mb-3 text-slate-300" />
            <p className="text-sm font-medium text-slate-400">Nenhuma bandeira encontrada</p>
            <p className="mt-1 text-xs text-slate-400">
              Tente ajustar os filtros ou cadastrar uma nova bandeira.
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <SortableHeader
                  label="Bandeira"
                  sortKey="nome"
                  activeKey={sortKey}
                  direction={direction}
                  onSort={toggleSort}
                />
                <SortableHeader
                  label="Cadastrada em"
                  sortKey="criado_em"
                  activeKey={sortKey}
                  direction={direction}
                  onSort={toggleSort}
                />
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {pageData.map((bandeira) => (
                <tr key={bandeira.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-800">{bandeira.nome}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{formatDate(bandeira.criado_em)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(bandeira)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-blue-200 hover:text-blue-600"
                      >
                        <Pencil size={13} />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setBandeiraParaRemover(bandeira)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-red-200 hover:text-red-600"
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
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/40 px-6 py-4">
            <p className="text-xs text-slate-500">
              Página {page} de {totalPages}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                    p === page ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>

      <BandeiraFormDialog open={dialogAberto} onClose={() => setDialogAberto(false)} bandeira={bandeiraEmEdicao} />

      <ConfirmDialog
        open={!!bandeiraParaRemover}
        title="Remover bandeira"
        message={`Tem certeza que deseja remover a bandeira "${bandeiraParaRemover?.nome}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Remover"
        danger
        loading={removerBandeira.isPending}
        onConfirm={confirmarRemocao}
        onCancel={() => setBandeiraParaRemover(null)}
      />
    </div>
  )
}
