import { useState } from 'react'
import { Gift, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { usePagination } from '@/hooks/usePagination'
import { useSortable } from '@/hooks/useSortable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { FilterBar } from '@/components/common/FilterBar'
import { SortableHeader } from '@/components/common/SortableHeader'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import { useRemoverTipoBeneficio, useTiposBeneficio } from '@/hooks/useCadastros'
import { CATEGORIAS_BENEFICIO, type TipoBeneficio } from '../types'
import { TipoBeneficioFormDialog } from '../components/TipoBeneficioFormDialog'

const PAGE_SIZE = 5

type ColunaOrdenavel = 'nome' | 'ativo' | 'criado_em'

function labelCategoria(valor: string) {
  return CATEGORIAS_BENEFICIO.find((c) => c.value === valor)?.label ?? valor
}

export default function TiposBeneficioPage() {
  const { data: tiposBeneficio = [], isLoading, isError, error } = useTiposBeneficio()
  const removerTipoBeneficio = useRemoverTipoBeneficio()
  const { showToast } = useToast()

  const [busca, setBusca] = useState('')
  const [statusRascunho, setStatusRascunho] = useState('')
  const [categoriaRascunho, setCategoriaRascunho] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('')
  const [filtroCategoria, setFiltroCategoria] = useState('')
  const [tipoEmEdicao, setTipoEmEdicao] = useState<TipoBeneficio | null>(null)
  const [dialogAberto, setDialogAberto] = useState(false)
  const [tipoParaRemover, setTipoParaRemover] = useState<TipoBeneficio | null>(null)

  const filtrados = tiposBeneficio.filter((tipo) => {
    const buscaLower = busca.trim().toLowerCase()
    const matchBusca =
      !buscaLower ||
      tipo.nome.toLowerCase().includes(buscaLower) ||
      tipo.descricao.toLowerCase().includes(buscaLower)
    const matchStatus =
      !filtroStatus ||
      (filtroStatus === 'ativo' && tipo.ativo) ||
      (filtroStatus === 'inativo' && !tipo.ativo)
    const matchCategoria = !filtroCategoria || tipo.categoria === filtroCategoria
    return matchBusca && matchStatus && matchCategoria
  })

  const { sorted, sortKey, direction, toggleSort } = useSortable<TipoBeneficio, ColunaOrdenavel>(
    filtrados,
    (tipo, key) => (key === 'ativo' ? Number(tipo.ativo) : tipo[key])
  )

  const { page, setPage, totalPages, pageData } = usePagination(sorted, PAGE_SIZE)

  const temFiltros = Boolean(busca || statusRascunho || categoriaRascunho)

  const aplicarFiltros = () => {
    setFiltroStatus(statusRascunho)
    setFiltroCategoria(categoriaRascunho)
    setPage(1)
  }

  const limparFiltros = () => {
    setBusca('')
    setStatusRascunho('')
    setCategoriaRascunho('')
    setFiltroStatus('')
    setFiltroCategoria('')
    setPage(1)
  }

  const abrirNovoTipo = () => {
    setTipoEmEdicao(null)
    setDialogAberto(true)
  }

  const abrirEdicao = (tipo: TipoBeneficio) => {
    setTipoEmEdicao(tipo)
    setDialogAberto(true)
  }

  const confirmarRemocao = async () => {
    if (!tipoParaRemover) return
    try {
      await removerTipoBeneficio.mutateAsync(tipoParaRemover.id)
      showToast('Tipo de benefício removido com sucesso.')
      setTipoParaRemover(null)
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tipos de Benefício</h1>
          <p className="mt-1 text-sm text-slate-500">
            Cadastre os tipos de benefício disponíveis para as campanhas.
          </p>
        </div>
        <button
          type="button"
          onClick={abrirNovoTipo}
          className="flex flex-shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700"
        >
          <Plus size={15} />
          Novo tipo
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
          value={categoriaRascunho}
          onChange={(e) => setCategoriaRascunho(e.target.value)}
          className="min-w-36 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">Todas as categorias</option>
          {CATEGORIAS_BENEFICIO.map((categoria) => (
            <option key={categoria.value} value={categoria.value}>
              {categoria.label}
            </option>
          ))}
        </select>

        <select
          value={statusRascunho}
          onChange={(e) => setStatusRascunho(e.target.value)}
          className="min-w-36 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">Todos os status</option>
          <option value="ativo">Ativo</option>
          <option value="inativo">Inativo</option>
        </select>
      </FilterBar>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Tipos cadastrados</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {filtrados.length} {filtrados.length === 1 ? 'tipo encontrado' : 'tipos encontrados'}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="px-6 py-16 text-center text-sm text-slate-400">
            Carregando tipos de benefício…
          </div>
        ) : isError ? (
          <div className="px-6 py-16 text-center text-sm text-red-500">
            {getErrorMessage(error, 'Não foi possível carregar os tipos de benefício.')}
          </div>
        ) : pageData.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Gift size={36} className="mx-auto mb-3 text-slate-300" />
            <p className="text-sm font-medium text-slate-400">Nenhum tipo de benefício encontrado</p>
            <p className="mt-1 text-xs text-slate-400">
              Tente ajustar os filtros ou cadastrar um novo tipo.
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <SortableHeader
                  label="Tipo de benefício"
                  sortKey="nome"
                  activeKey={sortKey}
                  direction={direction}
                  onSort={toggleSort}
                />
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Categoria
                </th>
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
              {pageData.map((tipo) => (
                <tr key={tipo.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-800">{tipo.nome}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {labelCategoria(tipo.categoria)}
                    </span>
                  </td>
                  <td className="max-w-sm px-4 py-4 text-sm text-slate-600">{tipo.descricao}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        tipo.ativo
                          ? 'border-green-200 bg-green-50 text-green-700'
                          : 'border-slate-200 bg-slate-100 text-slate-500'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${tipo.ativo ? 'bg-green-500' : 'bg-slate-400'}`} />
                      {tipo.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">{formatDate(tipo.criado_em)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(tipo)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-blue-200 hover:text-blue-600"
                      >
                        <Pencil size={13} />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setTipoParaRemover(tipo)}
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

      <TipoBeneficioFormDialog
        open={dialogAberto}
        onClose={() => setDialogAberto(false)}
        tipoBeneficio={tipoEmEdicao}
      />

      <ConfirmDialog
        open={!!tipoParaRemover}
        title="Remover tipo de benefício"
        message={`Tem certeza que deseja remover "${tipoParaRemover?.nome}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Remover"
        danger
        loading={removerTipoBeneficio.isPending}
        onConfirm={confirmarRemocao}
        onCancel={() => setTipoParaRemover(null)}
      />
    </div>
  )
}
