import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/common/Modal'
import { FieldError, FieldLabel, inputClass, textareaClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useAtualizarTipoBeneficio, useCriarTipoBeneficio } from '@/hooks/useCadastros'
import { tipoBeneficioFormSchema, type TipoBeneficio, type TipoBeneficioFormValues } from '../types'

interface TipoBeneficioFormDialogProps {
  open: boolean
  onClose: () => void
  tipoBeneficio?: TipoBeneficio | null
}

const VALORES_VAZIOS: TipoBeneficioFormValues = {
  codigo: '',
  nome: '',
  descricao: '',
  unidadeValor: '',
  ativo: true,
}

export function TipoBeneficioFormDialog({
  open,
  onClose,
  tipoBeneficio,
}: TipoBeneficioFormDialogProps) {
  const { showToast } = useToast()
  const criarTipoBeneficio = useCriarTipoBeneficio()
  const atualizarTipoBeneficio = useAtualizarTipoBeneficio()
  const emEdicao = !!tipoBeneficio

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TipoBeneficioFormValues>({
    resolver: zodResolver(tipoBeneficioFormSchema),
    defaultValues: VALORES_VAZIOS,
  })

  useEffect(() => {
    if (!open) return
    reset(
      tipoBeneficio
        ? {
            codigo: tipoBeneficio.codigo,
            nome: tipoBeneficio.nome,
            descricao: tipoBeneficio.descricao ?? '',
            unidadeValor: tipoBeneficio.unidadeValor ?? '',
            ativo: tipoBeneficio.ativo,
          }
        : VALORES_VAZIOS
    )
  }, [open, tipoBeneficio, reset])

  const onSubmit = async (dados: TipoBeneficioFormValues) => {
    try {
      if (emEdicao && tipoBeneficio) {
        await atualizarTipoBeneficio.mutateAsync({
          id: tipoBeneficio.id,
          dados: { nome: dados.nome, descricao: dados.descricao, unidadeValor: dados.unidadeValor, ativo: dados.ativo },
        })
        showToast('Tipo de benefício atualizado com sucesso.')
      } else {
        await criarTipoBeneficio.mutateAsync(dados)
        showToast('Tipo de benefício cadastrado com sucesso.')
      }
      onClose()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={emEdicao ? 'Editar tipo de benefício' : 'Novo tipo de benefício'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <FieldLabel>Código</FieldLabel>
          <input
            className={inputClass}
            placeholder="Ex: DESCONTO_PERCENTUAL"
            {...register('codigo')}
            disabled={emEdicao}
          />
          <FieldError message={errors.codigo?.message} />
        </div>

        <div>
          <FieldLabel>Nome</FieldLabel>
          <input className={inputClass} placeholder="Ex: Percentual (%)" {...register('nome')} />
          <FieldError message={errors.nome?.message} />
        </div>

        <div>
          <FieldLabel>Unidade de valor (opcional)</FieldLabel>
          <input className={inputClass} placeholder="Ex: %" {...register('unidadeValor')} />
          <FieldError message={errors.unidadeValor?.message} />
        </div>

        <div>
          <FieldLabel>Descrição (opcional)</FieldLabel>
          <textarea
            rows={3}
            className={textareaClass}
            placeholder="Descreva como este benefício funciona…"
            {...register('descricao')}
          />
          <FieldError message={errors.descricao?.message} />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="ativo"
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
            {...register('ativo')}
          />
          <label htmlFor="ativo" className="text-sm font-medium text-slate-700">
            Ativo
          </label>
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
