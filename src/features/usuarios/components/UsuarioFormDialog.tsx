import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/common/Modal'
import {
  btnPrimary,
  btnSecondary,
  FieldError,
  FieldLabel,
  inputClass,
  selectClass,
} from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useAtualizarUsuario, useCriarUsuario } from '../hooks'
import {
  chaveDoPerfil,
  paraPayloadDePerfil,
  perfilDoUsuario,
  usuarioFormSchema,
  type PerfilAcesso,
  type UsuarioAdmin,
  type UsuarioFormValues,
} from '../types'

interface UsuarioFormDialogProps {
  open: boolean
  onClose: () => void
  usuario?: UsuarioAdmin | null
  perfis: PerfilAcesso[]
  /** Permissões que o usuário logado possui; perfis acima do seu nível ficam desabilitados. */
  concedidas: string[]
  /** Editando o próprio cadastro: perfil e situação ficam travados (a API também bloqueia). */
  proprioUsuario?: boolean
}

const VAZIO: UsuarioFormValues = { nome: '', email: '', senha: '', perfilChave: '', ativo: true }

export function UsuarioFormDialog({ open, onClose, usuario, perfis, concedidas, proprioUsuario = false }: UsuarioFormDialogProps) {
  const { showToast } = useToast()
  const criar = useCriarUsuario()
  const atualizar = useAtualizarUsuario()
  const emEdicao = !!usuario

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UsuarioFormValues>({ resolver: zodResolver(usuarioFormSchema), defaultValues: VAZIO })

  useEffect(() => {
    if (!open) return
    reset(
      usuario
        ? { nome: usuario.nome, email: usuario.email, senha: '', perfilChave: perfilDoUsuario(usuario), ativo: usuario.ativo }
        : VAZIO
    )
  }, [open, usuario, reset])

  const onSubmit = async (dados: UsuarioFormValues) => {
    if (!emEdicao && dados.senha.length < 8) {
      setError('senha', { message: 'A senha deve ter no mínimo 8 caracteres' })
      return
    }
    if (emEdicao && dados.senha && dados.senha.length < 8) {
      setError('senha', { message: 'A senha deve ter no mínimo 8 caracteres' })
      return
    }

    try {
      if (usuario) {
        const mudouPerfil = dados.perfilChave !== perfilDoUsuario(usuario)
        await atualizar.mutateAsync({
          id: usuario.id,
          dados: {
            nome: dados.nome,
            email: dados.email,
            senha: dados.senha || undefined,
            ...(mudouPerfil ? paraPayloadDePerfil(dados.perfilChave) : {}),
            ...(proprioUsuario ? {} : { ativo: dados.ativo }),
          },
        })
        showToast('Usuário atualizado com sucesso.')
      } else {
        await criar.mutateAsync({
          nome: dados.nome,
          email: dados.email,
          senha: dados.senha,
          ...paraPayloadDePerfil(dados.perfilChave),
        })
        showToast('Usuário criado com sucesso.')
      }
      onClose()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  const concede = (p: PerfilAcesso) => p.permissoes.every((c) => concedidas.includes(c))

  return (
    <Modal open={open} onClose={onClose} title={emEdicao ? 'Editar usuário' : 'Novo usuário'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <FieldLabel htmlFor="usuario-nome">Nome</FieldLabel>
          <input id="usuario-nome" className={inputClass} maxLength={150} {...register('nome')} />
          <FieldError message={errors.nome?.message} />
        </div>

        <div>
          <FieldLabel htmlFor="usuario-email">E-mail</FieldLabel>
          <input id="usuario-email" type="email" autoComplete="off" className={inputClass} maxLength={254} {...register('email')} />
          <FieldError message={errors.email?.message} />
        </div>

        <div>
          <FieldLabel htmlFor="usuario-senha">{emEdicao ? 'Nova senha (opcional)' : 'Senha'}</FieldLabel>
          <input
            id="usuario-senha"
            type="password"
            autoComplete="new-password"
            className={inputClass}
            placeholder={emEdicao ? 'Deixe em branco para manter a atual' : 'Mínimo de 8 caracteres'}
            maxLength={128}
            {...register('senha')}
          />
          <FieldError message={errors.senha?.message} />
        </div>

        <div>
          <FieldLabel htmlFor="usuario-perfil">Perfil de acesso</FieldLabel>
          <select id="usuario-perfil" className={selectClass} disabled={proprioUsuario} {...register('perfilChave')}>
            <option value="">Selecione…</option>
            {perfis.map((p) => (
              <option key={chaveDoPerfil(p)} value={chaveDoPerfil(p)} disabled={!concede(p)}>
                {p.nome}
                {p.sistema ? ' (sistema)' : ''}
                {!concede(p) ? ' — acima do seu nível' : ''}
              </option>
            ))}
          </select>
          <FieldError message={errors.perfilChave?.message} />
          {proprioUsuario && (
            <p className="mt-1 text-xs text-slate-400">Você não pode alterar o seu próprio perfil de acesso.</p>
          )}
        </div>

        {emEdicao && !proprioUsuario && (
          <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
            <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-blue-600" {...register('ativo')} />
            Usuário ativo (desmarcar encerra as sessões e bloqueia o acesso)
          </label>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancelar
          </button>
          <button type="submit" disabled={isSubmitting} className={btnPrimary}>
            {isSubmitting ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
