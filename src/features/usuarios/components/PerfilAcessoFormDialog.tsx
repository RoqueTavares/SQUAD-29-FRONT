import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/common/Modal'
import {
  btnPrimary,
  btnSecondary,
  FieldError,
  FieldLabel,
  inputClass,
  textareaClass,
} from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useCriarPerfilAcesso, useAtualizarPerfilAcesso, usePermissoesCatalogo } from '../hooks'
import { perfilFormSchema, type PerfilAcesso, type PerfilFormValues } from '../types'
import { MatrizPermissoes } from './MatrizPermissoes'

interface PerfilAcessoFormDialogProps {
  open: boolean
  onClose: () => void
  /** Perfil em edição; perfis de sistema abrem somente leitura. */
  perfil?: PerfilAcesso | null
  /** Permissões que o usuário logado pode conceder. */
  concedidas: string[]
}

const VAZIO: PerfilFormValues = { nome: '', descricao: '' }

export function PerfilAcessoFormDialog({ open, onClose, perfil, concedidas }: PerfilAcessoFormDialogProps) {
  const { showToast } = useToast()
  const { data: catalogo = [], isLoading } = usePermissoesCatalogo()
  const criar = useCriarPerfilAcesso()
  const atualizar = useAtualizarPerfilAcesso()
  const [permissoes, setPermissoes] = useState<string[]>([])
  const [erroPermissoes, setErroPermissoes] = useState('')

  const somenteLeitura = !!perfil?.sistema
  const emEdicao = !!perfil?.id

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PerfilFormValues>({ resolver: zodResolver(perfilFormSchema), defaultValues: VAZIO })

  useEffect(() => {
    if (!open) return
    reset(perfil ? { nome: perfil.nome, descricao: perfil.descricao ?? '' } : VAZIO)
    setPermissoes(perfil?.permissoes ?? [])
    setErroPermissoes('')
  }, [open, perfil, reset])

  const onSubmit = async (dados: PerfilFormValues) => {
    if (permissoes.length === 0) {
      setErroPermissoes('Selecione ao menos uma permissão.')
      return
    }
    const payload = { nome: dados.nome, descricao: dados.descricao || undefined, permissoes }
    try {
      if (emEdicao && perfil?.id) {
        await atualizar.mutateAsync({ id: perfil.id, dados: payload })
        showToast('Perfil de acesso atualizado.')
      } else {
        await criar.mutateAsync(payload)
        showToast('Perfil de acesso criado.')
      }
      onClose()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  const titulo = somenteLeitura ? `Perfil ${perfil?.nome}` : emEdicao ? 'Editar perfil de acesso' : 'Novo perfil de acesso'

  return (
    <Modal open={open} onClose={onClose} title={titulo}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <FieldLabel htmlFor="perfil-nome">Nome do perfil</FieldLabel>
          <input
            id="perfil-nome"
            className={inputClass}
            placeholder="Ex: Atendimento"
            maxLength={100}
            disabled={somenteLeitura}
            {...register('nome')}
          />
          <FieldError message={errors.nome?.message} />
        </div>

        <div>
          <FieldLabel htmlFor="perfil-descricao">Descrição</FieldLabel>
          <textarea
            id="perfil-descricao"
            rows={2}
            className={textareaClass}
            placeholder="Para que serve este perfil (opcional)"
            maxLength={500}
            disabled={somenteLeitura}
            {...register('descricao')}
          />
          <FieldError message={errors.descricao?.message} />
        </div>

        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">Permissões</p>
          {somenteLeitura && (
            <p className="mb-2 text-xs text-slate-400">Perfis do sistema não podem ser alterados.</p>
          )}
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-400">Carregando permissões…</p>
          ) : (
            <MatrizPermissoes
              catalogo={catalogo}
              valor={permissoes}
              onChange={(v) => {
                setPermissoes(v)
                setErroPermissoes('')
              }}
              concedidas={concedidas}
              somenteLeitura={somenteLeitura}
            />
          )}
          <FieldError message={erroPermissoes} />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={btnSecondary}>
            {somenteLeitura ? 'Fechar' : 'Cancelar'}
          </button>
          {!somenteLeitura && (
            <button type="submit" disabled={isSubmitting} className={btnPrimary}>
              {isSubmitting ? 'Salvando…' : 'Salvar'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  )
}
