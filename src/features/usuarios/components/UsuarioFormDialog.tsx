import { useEffect, useState } from 'react'
import { isAxiosError } from 'axios'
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
import { formatCpf, mascararCpf, somenteDigitos } from '@/lib/utils'
import { buscarClientePorCpf, type ClienteResponse } from '@/features/vendas/services/transacoes.service'
import { useAtualizarUsuario, useCriarUsuario } from '../hooks'
import {
  PERFIL_CLIENTE,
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
    watch,
    formState: { errors, isSubmitting },
  } = useForm<UsuarioFormValues>({ resolver: zodResolver(usuarioFormSchema), defaultValues: VAZIO })

  const perfilChave = watch('perfilChave')
  const ehCliente = perfilChave === PERFIL_CLIENTE
  const clienteJaVinculado = emEdicao && usuario?.perfil === PERFIL_CLIENTE

  const [cpfBusca, setCpfBusca] = useState('')
  const [clienteEscolhido, setClienteEscolhido] = useState<ClienteResponse | null>(null)
  const [erroCliente, setErroCliente] = useState('')
  const [buscandoCliente, setBuscandoCliente] = useState(false)

  const buscarCliente = async () => {
    const digitos = somenteDigitos(cpfBusca)
    if (digitos.length !== 11) return setErroCliente('Informe o CPF com 11 dígitos.')
    setErroCliente('')
    setBuscandoCliente(true)
    try {
      const cliente = await buscarClientePorCpf(digitos)
      if (cliente) setClienteEscolhido(cliente)
      else setErroCliente('Cliente não cadastrado. Cadastre o cliente (Nova venda) antes de criar o acesso.')
    } catch (err) {
      setErroCliente(
        isAxiosError(err) && err.response?.status === 403
          ? 'Seu perfil não pode consultar clientes. Peça a quem tenha a permissão de clientes ou de vendas.'
          : getErrorMessage(err, 'Não foi possível buscar o cliente.')
      )
    } finally {
      setBuscandoCliente(false)
    }
  }

  useEffect(() => {
    if (!open) return
    setCpfBusca('')
    setClienteEscolhido(null)
    setErroCliente('')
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

    if (!emEdicao && dados.perfilChave === PERFIL_CLIENTE && !clienteEscolhido) {
      setErroCliente('Busque e selecione o cliente que usará este acesso.')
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
          ...(dados.perfilChave === PERFIL_CLIENTE && clienteEscolhido ? { clienteId: clienteEscolhido.id } : {}),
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
          <select
            id="usuario-perfil"
            className={selectClass}
            disabled={proprioUsuario || clienteJaVinculado}
            {...register('perfilChave')}
          >
            <option value="">Selecione…</option>
            {perfis.map((p) => (
              <option key={chaveDoPerfil(p)} value={chaveDoPerfil(p)} disabled={!concede(p)}>
                {p.nome}
                {p.sistema ? ' (sistema)' : ''}
                {!concede(p) ? ' — acima do seu nível' : ''}
              </option>
            ))}
            {(!emEdicao || clienteJaVinculado) && <option value={PERFIL_CLIENTE}>Cliente (portal de vouchers)</option>}
          </select>
          <FieldError message={errors.perfilChave?.message} />
          {proprioUsuario && (
            <p className="mt-1 text-xs text-slate-400">Você não pode alterar o seu próprio perfil de acesso.</p>
          )}
        </div>

        {ehCliente && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              O acesso de cliente enxerga apenas os próprios vouchers. Não usa grupo de lojas nem perfil de acesso.
            </p>
            {clienteJaVinculado ? (
              <p className="text-sm font-medium text-slate-700">Cliente vinculado a este acesso (não pode ser alterado).</p>
            ) : clienteEscolhido ? (
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                <span>
                  {clienteEscolhido.nome} — CPF {mascararCpf(clienteEscolhido.cpf)}
                </span>
                <button
                  type="button"
                  onClick={() => setClienteEscolhido(null)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-700"
                >
                  Trocar
                </button>
              </div>
            ) : (
              <div>
                <FieldLabel htmlFor="usuario-cliente-cpf">CPF do cliente</FieldLabel>
                <div className="flex gap-2">
                  <input
                    id="usuario-cliente-cpf"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="000.000.000-00"
                    value={cpfBusca}
                    onChange={(e) => setCpfBusca(formatCpf(e.target.value))}
                    className={inputClass}
                  />
                  <button type="button" onClick={buscarCliente} disabled={buscandoCliente} className={btnSecondary}>
                    {buscandoCliente ? 'Buscando…' : 'Buscar'}
                  </button>
                </div>
              </div>
            )}
            <FieldError message={erroCliente} />
          </div>
        )}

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
