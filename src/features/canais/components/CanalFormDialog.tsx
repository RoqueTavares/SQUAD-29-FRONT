import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/common/Modal'
import { FieldError, FieldLabel, inputClass, selectClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useAtualizarCanal, useCriarCanal } from '@/hooks/useCadastros'
import { canalFormSchema, STATUS_CANAL_SUGERIDOS, type Canal, type CanalFormValues } from '../types'

interface CanalFormDialogProps {
  open: boolean
  onClose: () => void
  canal?: Canal | null
}

const VALORES_VAZIOS: CanalFormValues = { nome: '', status: '' }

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

  return (
    <Modal open={open} onClose={onClose} title={emEdicao ? 'Editar canal' : 'Novo canal'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <FieldLabel>Nome do canal</FieldLabel>
          <input className={inputClass} placeholder="Ex: E-commerce" {...register('nome')} />
          <FieldError message={errors.nome?.message} />
        </div>

        <div>
          <FieldLabel>Status</FieldLabel>
          <select className={selectClass} {...register('status')}>
            <option value="" disabled>
              Selecione um status
            </option>
            {STATUS_CANAL_SUGERIDOS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <FieldError message={errors.status?.message} />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {isSubmitting ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
