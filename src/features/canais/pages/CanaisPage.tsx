import { useState } from 'react'
import { Pencil, Plus, Radio, Search, Trash2 } from 'lucide-react'
import { usePagination } from '@/hooks/usePagination'
import { useSortable } from '@/hooks/useSortable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { FilterBar } from '@/components/common/FilterBar'
import { SortableHeader } from '@/components/common/SortableHeader'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import { useCanais, useRemoverCanal } from '@/hooks/useCadastros'
import type { Canal } from '../types'
import { CanalFormDialog } from '../components/CanalFormDialog'

const PAGE_SIZE = 5

type ColunaOrdenavel = 'nome' | 'ativo' | 'criado_em'

export default function CanaisPage() {
  const { data: canais = [], isLoading, isError, error } = useCanais()
  const removerCanal = useRemoverCanal()
  const { showToast } = useToast()

  const [busca, setBusca] = useState('')
  const [statusRascunho, setStatusRascunho] = useState('')
  const [deRascunho, setDeRascunho] = useState('')
  const [ateRascunho, setAteRascunho] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('')
  const [filtroDe, setFiltroDe] = useState('')
  const [filtroAte, setFiltroAte] = useState('')
  const [canalEmEdicao, setCanalEmEdicao] = useState<Canal | null>(null)
  const [dialogAberto, setDialogAberto] = useState(false)
  const [canalParaRemover, setCanalParaRemover] = useState<Canal | null>(null)

  const filtrados = canais.filter((canal) => {
    const buscaLower = busca.trim().toLowerCase()
    const matchBusca =
      !buscaLower ||
      canal.nome.toLowerCase().includes(buscaLower) ||
      canal.descricao.toLowerCase().includes(buscaLower)
    const matchStatus =
      !filtroStatus ||
      (filtroStatus === 'ativo' && canal.ativo) ||
      (filtroStatus === 'inativo' && !canal.ativo)
    const matchPeriodo =
      (!filtroDe || canal.criado_em >= filtroDe) && (!filtroAte || canal.criado_em <= filtroAte)
    return matchBusca && matchStatus && matchPeriodo
  })

  const { sorted, sortKey, direction, toggleSort } = useSortable<Canal, ColunaOrdenavel>(
    filtrados,
    (canal, key) => (key === 'ativo' ? Number(canal.ativo) : canal[key])
  )

  const { page, setPage, totalPages, pageData } = usePagination(sorted, PAGE_SIZE)

  const temFiltros = Boolean(busca || statusRascunho || deRascunho || ateRascunho)

  const aplicarFiltros = () => {
    setFiltroStatus(statusRascunho)
    setFiltroDe(deRascunho)
    setFiltroAte(ateRascunho)
    setPage(1)
  }

  const limparFiltros = () => {
    setBusca('')
    setStatusRascunho('')
    setDeRascunho('')
    setAteRascunho('')
    setFiltroStatus('')
    setFiltroDe('')
    setFiltroAte('')
    setPage(1)
  }

  const abrirNovoCanal = () => {
    setCanalEmEdicao(null)
    setDialogAberto(true)
  }

  const abrirEdicao = (canal: Canal) => {
    setCanalEmEdicao(canal)
    setDialogAberto(true)
  }

  const confirmarRemocao = async () => {
    if (!canalParaRemover) return
    try {
      await removerCanal.mutateAsync(canalParaRemover.id)
      showToast('Canal removido com sucesso.')
      setCanalParaRemover(null)
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Canais</h1>
          <p className="mt-1 text-sm text-slate-500">
            Cadastre os canais de venda em que as campanhas podem ser utilizadas.
          </p>
        </div>
        <button
          type="button"
          onClick={abrirNovoCanal}
          className="flex flex-shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700"
        >
          <Plus size={15} />
          Novo canal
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
            placeholder="Buscar por nome ou descrição"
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
          className="min-w-36 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">Todos os status</option>
          <option value="ativo">Ativo</option>
          <option value="inativo">Inativo</option>
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={deRascunho}
            onChange={(e) => setDeRascunho(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <span className="text-sm text-slate-400">→</span>
          <input
            type="date"
            value={ateRascunho}
            onChange={(e) => setAteRascunho(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </FilterBar>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Canais cadastrados</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {filtrados.length} {filtrados.length === 1 ? 'canal encontrado' : 'canais encontrados'}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="px-6 py-16 text-center text-sm text-slate-400">Carregando canais…</div>
        ) : isError ? (
          <div className="px-6 py-16 text-center text-sm text-red-500">
            {getErrorMessage(error, 'Não foi possível carregar os canais.')}
          </div>
        ) : pageData.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Radio size={36} className="mx-auto mb-3 text-slate-300" />
            <p className="text-sm font-medium text-slate-400">Nenhum canal encontrado</p>
            <p className="mt-1 text-xs text-slate-400">
              Tente ajustar os filtros ou cadastrar um novo canal.
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <SortableHeader
                  label="Canal"
                  sortKey="nome"
                  activeKey={sortKey}
                  direction={direction}
                  onSort={toggleSort}
                />
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Descrição
                </th>
                <SortableHeader
                  label="Status"
                  sortKey="ativo"
                  activeKey={sortKey}
                  direction={direction}
                  onSort={toggleSort}
                />
                <SortableHeader
                  label="Cadastrado em"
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
              {pageData.map((canal) => (
                <tr key={canal.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-800">{canal.nome}</td>
                  <td className="max-w-sm px-4 py-4 text-sm text-slate-600">{canal.descricao}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        canal.ativo
                          ? 'border-green-200 bg-green-50 text-green-700'
                          : 'border-slate-200 bg-slate-100 text-slate-500'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${canal.ativo ? 'bg-green-500' : 'bg-slate-400'}`} />
                      {canal.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">{formatDate(canal.criado_em)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(canal)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-blue-200 hover:text-blue-600"
                      >
                        <Pencil size={13} />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setCanalParaRemover(canal)}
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

      <CanalFormDialog open={dialogAberto} onClose={() => setDialogAberto(false)} canal={canalEmEdicao} />

      <ConfirmDialog
        open={!!canalParaRemover}
        title="Remover canal"
        message={`Tem certeza que deseja remover o canal "${canalParaRemover?.nome}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Remover"
        danger
        loading={removerCanal.isPending}
        onConfirm={confirmarRemocao}
        onCancel={() => setCanalParaRemover(null)}
      />
    </div>
  )
}
