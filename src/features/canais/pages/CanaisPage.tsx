import { useMemo, useState } from 'react'
import { Pencil, Plus, Radio, Trash2 } from 'lucide-react'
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
import { btnPrimary, btnSmallDanger, btnSmallEdit, tdClass, thClass } from '@/components/common/form'
import { getErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import { tomStatusCadastro } from '@/lib/status'
import { useCanais, useRemoverCanal } from '@/hooks/useCadastros'
import type { Canal } from '../types'
import { CanalFormDialog } from '../components/CanalFormDialog'

const PAGE_SIZE = 8

type ColunaOrdenavel = 'nome' | 'status' | 'createdAt'

export default function CanaisPage() {
  const { data: canais = [], isLoading, isError, error } = useCanais()
  const removerCanal = useRemoverCanal()
  const { showToast } = useToast()

  const [busca, setBusca] = useState('')
  const [canalEmEdicao, setCanalEmEdicao] = useState<Canal | null>(null)
  const [dialogAberto, setDialogAberto] = useState(false)
  const [canalParaRemover, setCanalParaRemover] = useState<Canal | null>(null)

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return canais.filter((canal) => !termo || canal.nome.toLowerCase().includes(termo))
  }, [canais, busca])

  const { sorted, sortKey, direction, toggleSort } = useSortable<Canal, ColunaOrdenavel>(
    filtrados,
    (canal, key) => canal[key]
  )
  const { page, setPage, totalPages, pageData } = usePagination(sorted, PAGE_SIZE)

  const confirmarRemocao = async () => {
    if (!canalParaRemover) return
    try {
      await removerCanal.mutateAsync(canalParaRemover.id)
      showToast('Canal removido com sucesso.')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setCanalParaRemover(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Canais"
        description="Cadastre os canais de venda em que as campanhas podem ser utilizadas."
        action={
          <button
            type="button"
            onClick={() => {
              setCanalEmEdicao(null)
              setDialogAberto(true)
            }}
            className={btnPrimary}
          >
            <Plus size={15} aria-hidden="true" />
            Novo canal
          </button>
        }
      />

      <FilterBar
        onClear={() => {
          setBusca('')
          setPage(1)
        }}
        showClear={!!busca}
      >
        <SearchInput
          value={busca}
          onChange={(v) => {
            setBusca(v)
            setPage(1)
          }}
          placeholder="Buscar por nome"
        />
      </FilterBar>

      <Card
        flush
        title="Canais cadastrados"
        subtitle={`${filtrados.length} ${filtrados.length === 1 ? 'canal encontrado' : 'canais encontrados'}`}
      >
        {isLoading ? (
          <LoadingState message="Carregando canais…" />
        ) : isError ? (
          <ErrorState message={getErrorMessage(error, 'Não foi possível carregar os canais.')} />
        ) : pageData.length === 0 ? (
          <EmptyState
            icon={Radio}
            title="Nenhum canal encontrado"
            description="Tente ajustar a busca ou cadastrar um novo canal."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <SortableHeader label="Canal" sortKey="nome" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <SortableHeader label="Status" sortKey="status" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <SortableHeader label="Cadastrado em" sortKey="createdAt" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <th className={`${thClass} text-right`}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((canal) => (
                  <tr key={canal.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                    <td className={`${tdClass} font-semibold text-slate-800`}>{canal.nome}</td>
                    <td className={tdClass}>
                      <StatusBadge tom={tomStatusCadastro(canal.status)}>{canal.status}</StatusBadge>
                    </td>
                    <td className={tdClass}>{formatDate(canal.createdAt)}</td>
                    <td className={`${tdClass} text-right`}>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCanalEmEdicao(canal)
                            setDialogAberto(true)
                          }}
                          className={btnSmallEdit}
                        >
                          <Pencil size={13} aria-hidden="true" />
                          Editar
                        </button>
                        <button type="button" onClick={() => setCanalParaRemover(canal)} className={btnSmallDanger}>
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
