import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/common/Modal'
import { btnPrimary, btnSecondary, FieldError, FieldLabel, inputClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useAtualizarGrupoLojas, useCriarGrupoLojas } from '@/hooks/useCadastros'
import { grupoLojasFormSchema, type GrupoLojas, type GrupoLojasFormValues } from '../types'

interface GrupoLojasFormDialogProps {
  open: boolean
  onClose: () => void
  grupo?: GrupoLojas | null
}

const VALORES_VAZIOS: GrupoLojasFormValues = { nome: '' }

export function GrupoLojasFormDialog({ open, onClose, grupo }: GrupoLojasFormDialogProps) {
  const { showToast } = useToast()
  const criarGrupo = useCriarGrupoLojas()
  const atualizarGrupo = useAtualizarGrupoLojas()
  const emEdicao = !!grupo

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GrupoLojasFormValues>({ resolver: zodResolver(grupoLojasFormSchema), defaultValues: VALORES_VAZIOS })

  useEffect(() => {
    if (!open) return
    reset(grupo ? { nome: grupo.nome } : VALORES_VAZIOS)
  }, [open, grupo, reset])

  const onSubmit = async (dados: GrupoLojasFormValues) => {
    try {
      if (emEdicao && grupo) {
        await atualizarGrupo.mutateAsync({ id: grupo.id, dados })
        showToast('Grupo de lojas atualizado com sucesso.')
      } else {
        await criarGrupo.mutateAsync(dados)
        showToast('Grupo de lojas cadastrado com sucesso.')
      }
      onClose()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={emEdicao ? 'Editar grupo de lojas' : 'Novo grupo de lojas'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <FieldLabel htmlFor="grupo-nome">Nome do grupo</FieldLabel>
          <input
            id="grupo-nome"
            className={inputClass}
            placeholder="Ex: Rede Sudeste"
            maxLength={200}
            {...register('nome')}
          />
          <FieldError message={errors.nome?.message} />
        </div>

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
