import { useState } from 'react'
import { Eye, Lock, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { Card } from '@/components/common/Card'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useToast } from '@/components/common/ToastProvider'
import { btnPrimary, btnSmallDanger, btnSmallEdit } from '@/components/common/form'
import { usePermissao } from '@/features/auth/usePermissao'
import { getErrorMessage } from '@/lib/api-error'
import { useExcluirPerfilAcesso, usePerfisAcesso } from '../hooks'
import type { PerfilAcesso } from '../types'
import { PerfilAcessoFormDialog } from './PerfilAcessoFormDialog'

export function PerfisTab() {
  const { permissoes: minhasPermissoes } = usePermissao()
  const { data: perfis = [], isLoading, isError, error } = usePerfisAcesso()
  const excluir = useExcluirPerfilAcesso()
  const { showToast } = useToast()

  const [dialogAberto, setDialogAberto] = useState(false)
  const [selecionado, setSelecionado] = useState<PerfilAcesso | null>(null)
  const [paraExcluir, setParaExcluir] = useState<PerfilAcesso | null>(null)

  const abrir = (perfil: PerfilAcesso | null) => {
    setSelecionado(perfil)
    setDialogAberto(true)
  }

  const concede = (p: PerfilAcesso) => p.permissoes.every((c) => minhasPermissoes.includes(c))

  const confirmarExclusao = async () => {
    if (!paraExcluir?.id) return
    try {
      await excluir.mutateAsync(paraExcluir.id)
      showToast('Perfil de acesso excluído.')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setParaExcluir(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-slate-500">
          Perfis definem o que cada usuário pode ver e fazer. Administrador e Gestor são do sistema; crie perfis
          personalizados escolhendo exatamente as permissões necessárias.
        </p>
        <button type="button" onClick={() => abrir(null)} className={btnPrimary}>
          <Plus size={15} aria-hidden="true" />
          Novo perfil
        </button>
      </div>

      {isLoading ? (
        <Card>
          <LoadingState message="Carregando perfis…" />
        </Card>
      ) : isError ? (
        <Card>
          <ErrorState message={getErrorMessage(error, 'Não foi possível carregar os perfis.')} />
        </Card>
      ) : perfis.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="Nenhum perfil encontrado" bordered />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {perfis.map((p) => (
            <Card key={p.id ?? p.nome} className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-semibold text-slate-800">{p.nome}</h3>
                  <p className="mt-1 line-clamp-2 min-h-8 text-xs text-slate-500">{p.descricao ?? 'Sem descrição.'}</p>
                </div>
                {p.sistema ? (
                  <StatusBadge tom="neutral">
                    <Lock size={11} aria-hidden="true" />
                    Sistema
                  </StatusBadge>
                ) : (
                  <StatusBadge tom="info">Personalizado</StatusBadge>
                )}
              </div>

              <dl className="mt-4 flex gap-6 text-xs text-slate-500">
                <div>
                  <dt>Permissões</dt>
                  <dd className="mt-0.5 text-lg font-semibold text-slate-800">{p.permissoes.length}</dd>
                </div>
                <div>
                  <dt>Usuários</dt>
                  <dd className="mt-0.5 text-lg font-semibold text-slate-800">{p.totalUsuarios}</dd>
                </div>
              </dl>

              <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-4">
                {p.sistema ? (
                  <button type="button" onClick={() => abrir(p)} className={btnSmallEdit}>
                    <Eye size={13} aria-hidden="true" />
                    Ver permissões
                  </button>
                ) : concede(p) ? (
                  <>
                    <button type="button" onClick={() => abrir(p)} className={btnSmallEdit}>
                      <Pencil size={13} aria-hidden="true" />
                      Editar
                    </button>
                    <button type="button" onClick={() => setParaExcluir(p)} className={btnSmallDanger}>
                      <Trash2 size={13} aria-hidden="true" />
                      Excluir
                    </button>
                  </>
                ) : (
                  <span className="text-xs text-slate-400">Acima do seu nível</span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <PerfilAcessoFormDialog
        open={dialogAberto}
        onClose={() => setDialogAberto(false)}
        perfil={selecionado}
        concedidas={minhasPermissoes}
      />

      <ConfirmDialog
        open={!!paraExcluir}
        title="Excluir perfil de acesso"
        message={`Tem certeza que deseja excluir o perfil "${paraExcluir?.nome}"? Só é possível se nenhum usuário o utilizar.`}
        confirmLabel="Excluir"
        danger
        loading={excluir.isPending}
        onConfirm={confirmarExclusao}
        onCancel={() => setParaExcluir(null)}
      />
    </div>
  )
}
