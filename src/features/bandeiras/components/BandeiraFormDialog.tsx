import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/common/Modal'
import { FieldError, FieldLabel, inputClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useAtualizarBandeira, useCriarBandeira } from '@/hooks/useCadastros'
import { bandeiraFormSchema, type Bandeira, type BandeiraFormValues } from '../types'

interface BandeiraFormDialogProps {
  open: boolean
  onClose: () => void
  bandeira?: Bandeira | null
}

const VALORES_VAZIOS: BandeiraFormValues = { nome: '' }

export function BandeiraFormDialog({ open, onClose, bandeira }: BandeiraFormDialogProps) {
  const { showToast } = useToast()
  const criarBandeira = useCriarBandeira()
  const atualizarBandeira = useAtualizarBandeira()
  const emEdicao = !!bandeira

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BandeiraFormValues>({ resolver: zodResolver(bandeiraFormSchema), defaultValues: VALORES_VAZIOS })

  useEffect(() => {
    if (!open) return
    reset(bandeira ? { nome: bandeira.nome } : VALORES_VAZIOS)
  }, [open, bandeira, reset])

  const onSubmit = async (dados: BandeiraFormValues) => {
    try {
      if (emEdicao && bandeira) {
        await atualizarBandeira.mutateAsync({ id: bandeira.id, dados })
        showToast('Bandeira atualizada com sucesso.')
      } else {
        await criarBandeira.mutateAsync(dados)
        showToast('Bandeira cadastrada com sucesso.')
      }
      onClose()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={emEdicao ? 'Editar bandeira' : 'Nova bandeira'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <FieldLabel>Nome da bandeira</FieldLabel>
          <input
            className={inputClass}
            placeholder="Ex: Grupo Centro-Sul"
            {...register('nome')}
          />
          <FieldError message={errors.nome?.message} />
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
