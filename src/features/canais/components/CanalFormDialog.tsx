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
import { STATUS_CADASTRO_OPCOES } from '@/lib/status'
import { useAtualizarCanal, useCriarCanal } from '@/hooks/useCadastros'
import { canalFormSchema, type Canal, type CanalFormValues } from '../types'

interface CanalFormDialogProps {
  open: boolean
  onClose: () => void
  canal?: Canal | null
}

const VALORES_VAZIOS: CanalFormValues = { nome: '', status: 'Ativo' }

export function CanalFormDialog({ open, onClose, canal }: CanalFormDialogProps) {
  const { showToast } = useToast()
  const criarCanal = useCriarCanal()
  const atualizarCanal = useAtualizarCanal()
  const emEdicao = !!canal

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CanalFormValues>({ resolver: zodResolver(canalFormSchema), defaultValues: VALORES_VAZIOS })

  useEffect(() => {
    if (!open) return
    reset(canal ? { nome: canal.nome, status: canal.status } : VALORES_VAZIOS)
  }, [open, canal, reset])

  const onSubmit = async (dados: CanalFormValues) => {
    try {
      if (emEdicao && canal) {
        await atualizarCanal.mutateAsync({ id: canal.id, dados })
        showToast('Canal atualizado com sucesso.')
      } else {
        await criarCanal.mutateAsync(dados)
        showToast('Canal cadastrado com sucesso.')
      }
      onClose()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  const opcoesStatus: string[] = [...STATUS_CADASTRO_OPCOES]
  if (canal?.status && !opcoesStatus.includes(canal.status)) opcoesStatus.push(canal.status)

  return (
    <Modal open={open} onClose={onClose} title={emEdicao ? 'Editar canal' : 'Novo canal'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <FieldLabel htmlFor="canal-nome">Nome do canal</FieldLabel>
          <input
            id="canal-nome"
            className={inputClass}
            placeholder="Ex: E-commerce"
            maxLength={200}
            {...register('nome')}
          />
          <FieldError message={errors.nome?.message} />
        </div>

        <div>
          <FieldLabel htmlFor="canal-status">Status</FieldLabel>
          <select id="canal-status" className={selectClass} {...register('status')}>
            {opcoesStatus.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <FieldError message={errors.status?.message} />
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
