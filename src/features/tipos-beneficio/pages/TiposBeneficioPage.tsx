import { useMemo, useState } from 'react'
import { Gift, Pencil, Plus, Trash2 } from 'lucide-react'
import { usePagination } from '@/hooks/usePagination'
import { useSortable } from '@/hooks/useSortable'
import { Card } from '@/components/common/Card'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/EmptyState'
import { FilterBar } from '@/components/common/FilterBar'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { SearchInput } from '@/components/common/SearchInput'
import { SortableHeader } from '@/components/common/SortableHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useToast } from '@/components/common/ToastProvider'
import {
  btnPrimary,
  btnSmallDanger,
  btnSmallEdit,
  selectClass,
  tdClass,
  thClass,
} from '@/components/common/form'
import { getErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import { useRemoverTipoBeneficio, useTiposBeneficio } from '@/hooks/useCadastros'
import { rotuloUnidade, type TipoBeneficio } from '../types'
import { TipoBeneficioFormDialog } from '../components/TipoBeneficioFormDialog'

const PAGE_SIZE = 8

type ColunaOrdenavel = 'nome' | 'codigo' | 'createdAt'

export default function TiposBeneficioPage() {
  const { data: tiposBeneficio = [], isLoading, isError, error } = useTiposBeneficio()
  const removerTipoBeneficio = useRemoverTipoBeneficio()
  const { showToast } = useToast()

  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('')
  const [tipoEmEdicao, setTipoEmEdicao] = useState<TipoBeneficio | null>(null)
  const [dialogAberto, setDialogAberto] = useState(false)
  const [tipoParaRemover, setTipoParaRemover] = useState<TipoBeneficio | null>(null)

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return tiposBeneficio.filter((tipo) => {
      const passaBusca =
        !termo || tipo.nome.toLowerCase().includes(termo) || tipo.codigo.toLowerCase().includes(termo)
      const passaStatus =
        !filtroStatus || (filtroStatus === 'ativo' ? tipo.ativo : !tipo.ativo)
      return passaBusca && passaStatus
    })
  }, [tiposBeneficio, busca, filtroStatus])

  const { sorted, sortKey, direction, toggleSort } = useSortable<TipoBeneficio, ColunaOrdenavel>(
    filtrados,
    (tipo, key) => tipo[key]
  )
  const { page, setPage, totalPages, pageData } = usePagination(sorted, PAGE_SIZE)

  const confirmarRemocao = async () => {
    if (!tipoParaRemover) return
    try {
      await removerTipoBeneficio.mutateAsync(tipoParaRemover.id)
      showToast('Tipo de benefício removido com sucesso.')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setTipoParaRemover(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tipos de benefício"
        description="Cadastre os tipos de benefício disponíveis para as campanhas."
        action={
          <button
            type="button"
            onClick={() => {
              setTipoEmEdicao(null)
              setDialogAberto(true)
            }}
            className={btnPrimary}
          >
            <Plus size={15} aria-hidden="true" />
            Novo tipo
          </button>
        }
      />

      <FilterBar
        onClear={() => {
          setBusca('')
          setFiltroStatus('')
          setPage(1)
        }}
        showClear={!!busca || !!filtroStatus}
      >
        <SearchInput
          value={busca}
          onChange={(v) => {
            setBusca(v)
            setPage(1)
          }}
          placeholder="Buscar por nome ou código"
        />
        <select
          aria-label="Filtrar por status"
          value={filtroStatus}
          onChange={(e) => {
            setFiltroStatus(e.target.value)
            setPage(1)
          }}
          className={`${selectClass} w-auto min-w-40`}
        >
          <option value="">Todos os status</option>
          <option value="ativo">Ativo</option>
          <option value="inativo">Inativo</option>
        </select>
      </FilterBar>

      <Card
        flush
        title="Tipos cadastrados"
        subtitle={`${filtrados.length} ${filtrados.length === 1 ? 'tipo encontrado' : 'tipos encontrados'}`}
      >
        {isLoading ? (
          <LoadingState message="Carregando tipos de benefício…" />
        ) : isError ? (
          <ErrorState message={getErrorMessage(error, 'Não foi possível carregar os tipos de benefício.')} />
        ) : pageData.length === 0 ? (
          <EmptyState
            icon={Gift}
            title="Nenhum tipo de benefício encontrado"
            description="Tente ajustar os filtros ou cadastrar um novo tipo."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <SortableHeader label="Tipo de benefício" sortKey="nome" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <SortableHeader label="Código" sortKey="codigo" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <th className={thClass}>Unidade</th>
                  <th className={thClass}>Descrição</th>
                  <th className={thClass}>Status</th>
                  <SortableHeader label="Cadastrado em" sortKey="createdAt" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <th className={`${thClass} text-right`}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((tipo) => (
                  <tr key={tipo.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                    <td className={`${tdClass} font-semibold text-slate-800`}>{tipo.nome}</td>
                    <td className={tdClass}>
                      <StatusBadge tom="info">{tipo.codigo}</StatusBadge>
                    </td>
                    <td className={tdClass}>{rotuloUnidade(tipo.unidadeValor)}</td>
                    <td className={`${tdClass} max-w-xs`}>{tipo.descricao || '—'}</td>
                    <td className={tdClass}>
                      <StatusBadge tom={tipo.ativo ? 'success' : 'neutral'}>
                        {tipo.ativo ? 'Ativo' : 'Inativo'}
                      </StatusBadge>
                    </td>
                    <td className={tdClass}>{formatDate(tipo.createdAt)}</td>
                    <td className={`${tdClass} text-right`}>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTipoEmEdicao(tipo)
                            setDialogAberto(true)
                          }}
                          className={btnSmallEdit}
                        >
                          <Pencil size={13} aria-hidden="true" />
                          Editar
                        </button>
                        <button type="button" onClick={() => setTipoParaRemover(tipo)} className={btnSmallDanger}>
                          <Trash2 size={13} aria-hidden="true" />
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

        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </Card>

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
