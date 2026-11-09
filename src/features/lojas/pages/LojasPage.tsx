import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Pencil, Plus, Store, Trash2 } from 'lucide-react'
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
import { useLojas, useRemoverLoja } from '@/hooks/useCadastros'
import type { Loja } from '../types'
import { LojaFormDialog } from '../components/LojaFormDialog'
import { listarGruposLojas } from '../services/gruposLojas.service'

const PAGE_SIZE = 8

type ColunaOrdenavel = 'nome' | 'status' | 'createdAt'

export default function LojasPage() {
  const { data: lojas = [], isLoading, isError, error } = useLojas()
  const { data: grupos = [] } = useQuery({ queryKey: ['grupos-lojas'], queryFn: listarGruposLojas })
  const removerLoja = useRemoverLoja()
  const { showToast } = useToast()

  const [busca, setBusca] = useState('')
  const [lojaEmEdicao, setLojaEmEdicao] = useState<Loja | null>(null)
  const [dialogAberto, setDialogAberto] = useState(false)
  const [lojaParaRemover, setLojaParaRemover] = useState<Loja | null>(null)

  const nomeDoGrupo = useMemo(() => new Map(grupos.map((g) => [g.id, g.nome])), [grupos])

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return lojas.filter(
      (loja) =>
        !termo ||
        loja.nome.toLowerCase().includes(termo) ||
        (loja.cnpj ?? '').toLowerCase().includes(termo)
    )
  }, [lojas, busca])

  const { sorted, sortKey, direction, toggleSort } = useSortable<Loja, ColunaOrdenavel>(
    filtradas,
    (loja, key) => loja[key]
  )
  const { page, setPage, totalPages, pageData } = usePagination(sorted, PAGE_SIZE)

  const confirmarRemocao = async () => {
    if (!lojaParaRemover) return
    try {
      await removerLoja.mutateAsync(lojaParaRemover.id)
      showToast('Loja removida com sucesso.')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setLojaParaRemover(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lojas"
        description="Cadastre e gerencie as lojas que participam das campanhas."
        action={
          <button
            type="button"
            onClick={() => {
              setLojaEmEdicao(null)
              setDialogAberto(true)
            }}
            className={btnPrimary}
          >
            <Plus size={15} aria-hidden="true" />
            Nova loja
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
          placeholder="Buscar por nome ou CNPJ"
        />
      </FilterBar>

      <Card
        flush
        title="Lojas cadastradas"
        subtitle={`${filtradas.length} ${filtradas.length === 1 ? 'loja encontrada' : 'lojas encontradas'}`}
      >
        {isLoading ? (
          <LoadingState message="Carregando lojas…" />
        ) : isError ? (
          <ErrorState message={getErrorMessage(error, 'Não foi possível carregar as lojas.')} />
        ) : pageData.length === 0 ? (
          <EmptyState
            icon={Store}
            title="Nenhuma loja encontrada"
            description="Tente ajustar a busca ou cadastrar uma nova loja."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <SortableHeader label="Loja" sortKey="nome" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <th className={thClass}>Grupo</th>
                  <th className={thClass}>CNPJ</th>
                  <SortableHeader label="Status" sortKey="status" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <SortableHeader label="Cadastrada em" sortKey="createdAt" activeKey={sortKey} direction={direction} onSort={toggleSort} />
                  <th className={`${thClass} text-right`}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((loja) => (
                  <tr key={loja.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                    <td className={`${tdClass} font-semibold text-slate-800`}>{loja.nome}</td>
                    <td className={tdClass}>{nomeDoGrupo.get(loja.grupoId) ?? '—'}</td>
                    <td className={tdClass}>{loja.cnpj ?? '—'}</td>
                    <td className={tdClass}>
                      <StatusBadge tom={tomStatusCadastro(loja.status)}>{loja.status}</StatusBadge>
                    </td>
                    <td className={tdClass}>{formatDate(loja.createdAt)}</td>
                    <td className={`${tdClass} text-right`}>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setLojaEmEdicao(loja)
                            setDialogAberto(true)
                          }}
                          className={btnSmallEdit}
                        >
                          <Pencil size={13} aria-hidden="true" />
                          Editar
                        </button>
                        <button type="button" onClick={() => setLojaParaRemover(loja)} className={btnSmallDanger}>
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
