import { useMemo, useState } from 'react'
import { isAxiosError } from 'axios'
import { Layers, Pencil, Plus, Trash2 } from 'lucide-react'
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
import { useToast } from '@/components/common/ToastProvider'
import { btnPrimary, btnSmallDanger, btnSmallEdit, tdClass, thClass } from '@/components/common/form'
import { getErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import { useGruposLojas, useLojas, useRemoverGrupoLojas } from '@/hooks/useCadastros'
import type { GrupoLojas } from '../types'
import { GrupoLojasFormDialog } from '../components/GrupoLojasFormDialog'

const PAGE_SIZE = 8

type ColunaOrdenavel = 'nome' | 'createdAt'

const MSG_EM_USO =
  'Este grupo não pode ser removido porque possui lojas, campanhas ou usuários vinculados. Remova ou mova os vínculos antes.'

export default function GruposLojasPage() {
  const { data: grupos = [], isLoading, isError, error } = useGruposLojas()
  const { data: lojas = [] } = useLojas()
  const removerGrupo = useRemoverGrupoLojas()
  const { showToast } = useToast()

  const [busca, setBusca] = useState('')
  const [grupoEmEdicao, setGrupoEmEdicao] = useState<GrupoLojas | null>(null)
  const [dialogAberto, setDialogAberto] = useState(false)
  const [grupoParaRemover, setGrupoParaRemover] = useState<GrupoLojas | null>(null)

  const lojasPorGrupo = useMemo(() => {
    const mapa = new Map<string, number>()
    for (const loja of lojas) mapa.set(loja.grupoId, (mapa.get(loja.grupoId) ?? 0) + 1)
    return mapa
  }, [lojas])

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return grupos.filter((g) => !termo || g.nome.toLowerCase().includes(termo))
  }, [grupos, busca])

  const { sorted, sortKey, direction, toggleSort } = useSortable<GrupoLojas, ColunaOrdenavel>(
    filtrados,
    (grupo, key) => grupo[key]
  )
  const { page, setPage, totalPages, pageData } = usePagination(sorted, PAGE_SIZE)

  const confirmarRemocao = async () => {
    if (!grupoParaRemover) return
    try {
      await removerGrupo.mutateAsync(grupoParaRemover.id)
      showToast('Grupo de lojas removido com sucesso.')
    } catch (err) {
      const emUso = isAxiosError(err) && err.response?.status === 409
      showToast(emUso ? MSG_EM_USO : getErrorMessage(err), 'error')
    } finally {
      setGrupoParaRemover(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Grupos de Lojas"
        description="Agrupe lojas para definir onde as campanhas são válidas e quem pode gerenciá-las."
        action={
          <button
            type="button"
            onClick={() => {
              setGrupoEmEdicao(null)
              setDialogAberto(true)
            }}
            className={btnPrimary}
          >
            <Plus size={15} aria-hidden="true" />
            Novo grupo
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
        title="Grupos cadastrados"
        subtitle={`${filtrados.length} ${filtrados.length === 1 ? 'grupo encontrado' : 'grupos encontrados'}`}
      >
        {isLoading ? (
          <LoadingState message="Carregando grupos…" />
        ) : isError ? (
          <ErrorState message={getErrorMessage(error, 'Não foi possível carregar os grupos de lojas.')} />
        ) : pageData.length === 0 ? (
          <EmptyState
            icon={Layers}
            title={busca ? 'Nenhum grupo encontrado' : 'Nenhum grupo cadastrado'}
            description={busca ? 'Tente ajustar a busca.' : 'Cadastre um grupo antes de criar lojas e campanhas.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <SortableHeader label="Grupo" sortKey="nome" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <th className={thClass}>Lojas</th>
                  <SortableHeader label="Cadastrado em" sortKey="createdAt" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <th className={`${thClass} text-right`}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((grupo) => (
                  <tr key={grupo.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                    <td className={`${tdClass} font-semibold text-slate-800`}>{grupo.nome}</td>
                    <td className={tdClass}>{lojasPorGrupo.get(grupo.id) ?? 0}</td>
                    <td className={tdClass}>{formatDate(grupo.createdAt)}</td>
                    <td className={`${tdClass} text-right`}>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setGrupoEmEdicao(grupo)
                            setDialogAberto(true)
                          }}
                          className={btnSmallEdit}
                        >
                          <Pencil size={13} aria-hidden="true" />
                          Editar
                        </button>
                        <button type="button" onClick={() => setGrupoParaRemover(grupo)} className={btnSmallDanger}>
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

      <GrupoLojasFormDialog open={dialogAberto} onClose={() => setDialogAberto(false)} grupo={grupoEmEdicao} />

      <ConfirmDialog
        open={!!grupoParaRemover}
        title="Remover grupo de lojas"
        message={`Tem certeza que deseja remover o grupo "${grupoParaRemover?.nome}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Remover"
        danger
        loading={removerGrupo.isPending}
        onConfirm={confirmarRemocao}
        onCancel={() => setGrupoParaRemover(null)}
      />
    </div>
  )
}
