import { useMemo, useState } from 'react'
import { KeyRound, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { usePagination } from '@/hooks/usePagination'
import { Card } from '@/components/common/Card'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/EmptyState'
import { FilterBar } from '@/components/common/FilterBar'
import { Pagination } from '@/components/common/Pagination'
import { SearchInput } from '@/components/common/SearchInput'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useToast } from '@/components/common/ToastProvider'
import { btnPrimary, btnSmallDanger, btnSmallEdit, tdClass, thClass } from '@/components/common/form'
import { useAuthContext } from '@/context/AuthContext'
import { usePermissao } from '@/features/auth/usePermissao'
import { getErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import { useExcluirUsuario, usePerfisAcesso, useUsuarios } from '../hooks'
import type { UsuarioAdmin } from '../types'
import { RedefinirSenhaDialog } from './RedefinirSenhaDialog'
import { UsuarioFormDialog } from './UsuarioFormDialog'

const PAGE_SIZE = 8

export function UsuariosTab() {
  const { usuario: logado } = useAuthContext()
  const { permissoes: minhasPermissoes } = usePermissao()
  const { data: usuarios = [], isLoading, isError, error } = useUsuarios()
  const { data: perfis = [] } = usePerfisAcesso()
  const excluir = useExcluirUsuario()
  const { showToast } = useToast()

  const [busca, setBusca] = useState('')
  const [dialogAberto, setDialogAberto] = useState(false)
  const [emEdicao, setEmEdicao] = useState<UsuarioAdmin | null>(null)
  const [paraSenha, setParaSenha] = useState<UsuarioAdmin | null>(null)
  const [paraExcluir, setParaExcluir] = useState<UsuarioAdmin | null>(null)

  const souAdmin = logado?.papel === 'admin'

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return usuarios.filter(
      (u) => !termo || u.nome.toLowerCase().includes(termo) || u.email.toLowerCase().includes(termo)
    )
  }, [usuarios, busca])

  const { page, setPage, totalPages, pageData } = usePagination(filtrados, PAGE_SIZE)

  // Espelha a regra da API: só altera quem possui todas as permissões do alvo (administradores só por administradores).
  const podeAlterar = (alvo: UsuarioAdmin) =>
    alvo.id === logado?.id || souAdmin || alvo.permissoes.every((p) => minhasPermissoes.includes(p))

  const confirmarExclusao = async () => {
    if (!paraExcluir) return
    try {
      await excluir.mutateAsync(paraExcluir.id)
      showToast('Usuário excluído com sucesso.')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setParaExcluir(null)
    }
  }

  return (
    <div className="space-y-6">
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
          placeholder="Buscar por nome ou e-mail"
        />
        <button
          type="button"
          onClick={() => {
            setEmEdicao(null)
            setDialogAberto(true)
          }}
          className={btnPrimary}
        >
          <Plus size={15} aria-hidden="true" />
          Novo usuário
        </button>
      </FilterBar>

      <Card
        flush
        title="Usuários cadastrados"
        subtitle={`${filtrados.length} ${filtrados.length === 1 ? 'usuário encontrado' : 'usuários encontrados'}`}
      >
        {isLoading ? (
          <LoadingState message="Carregando usuários…" />
        ) : isError ? (
          <ErrorState message={getErrorMessage(error, 'Não foi possível carregar os usuários.')} />
        ) : pageData.length === 0 ? (
          <EmptyState icon={Users} title="Nenhum usuário encontrado" description="Tente ajustar a busca ou cadastrar um novo usuário." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className={thClass}>Usuário</th>
                  <th className={thClass}>Perfil de acesso</th>
                  <th className={thClass}>Situação</th>
                  <th className={thClass}>Cadastrado em</th>
                  <th className={`${thClass} text-right`}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((u) => {
                  const proprio = u.id === logado?.id
                  const alteravel = podeAlterar(u)
                  return (
                    <tr key={u.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                      <td className={tdClass}>
                        <p className="font-semibold text-slate-800">
                          {u.nome}
                          {proprio && <span className="ml-2 text-xs font-normal text-slate-400">(você)</span>}
                        </p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </td>
                      <td className={tdClass}>
                        <p className="font-medium text-slate-700">{u.perfilAcessoNome ?? u.perfil}</p>
                        <p className="text-xs text-slate-400">{u.permissoes.length} permissões</p>
                      </td>
                      <td className={tdClass}>
                        <StatusBadge tom={u.ativo ? 'success' : 'muted'}>{u.ativo ? 'Ativo' : 'Inativo'}</StatusBadge>
                      </td>
                      <td className={tdClass}>{formatDate(u.createdAt)}</td>
                      <td className={`${tdClass} text-right`}>
                        <div className="flex justify-end gap-2">
                          {alteravel ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEmEdicao(u)
                                  setDialogAberto(true)
                                }}
                                className={btnSmallEdit}
                              >
                                <Pencil size={13} aria-hidden="true" />
                                Editar
                              </button>
                              {!proprio && (
                                <>
                                  <button type="button" onClick={() => setParaSenha(u)} className={btnSmallEdit}>
                                    <KeyRound size={13} aria-hidden="true" />
                                    Senha
                                  </button>
                                  <button type="button" onClick={() => setParaExcluir(u)} className={btnSmallDanger}>
                                    <Trash2 size={13} aria-hidden="true" />
                                    Excluir
                                  </button>
                                </>
                              )}
                            </>
                          ) : (
                            <span className="text-xs text-slate-400">Acima do seu nível</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </Card>

      <UsuarioFormDialog
        open={dialogAberto}
        onClose={() => setDialogAberto(false)}
        usuario={emEdicao}
        perfis={perfis}
        concedidas={minhasPermissoes}
        proprioUsuario={!!emEdicao && emEdicao.id === logado?.id}
      />

      <RedefinirSenhaDialog usuario={paraSenha} onClose={() => setParaSenha(null)} />

      <ConfirmDialog
        open={!!paraExcluir}
        title="Excluir usuário"
        message={`Tem certeza que deseja excluir "${paraExcluir?.nome}"? Se ele já tiver histórico, prefira desativar o acesso em Editar.`}
        confirmLabel="Excluir"
        danger
        loading={excluir.isPending}
        onConfirm={confirmarExclusao}
        onCancel={() => setParaExcluir(null)}
      />
    </div>
  )
}
