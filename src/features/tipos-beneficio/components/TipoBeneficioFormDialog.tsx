import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/common/Modal'
import { FieldError, FieldLabel, inputClass, selectClass, textareaClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useAtualizarTipoBeneficio, useCriarTipoBeneficio } from '@/hooks/useCadastros'
import {
  tipoBeneficioFormSchema,
  UNIDADES_VALOR_SUGERIDAS,
  type TipoBeneficio,
  type TipoBeneficioFormValues,
} from '../types'

interface TipoBeneficioFormDialogProps {
  open: boolean
  onClose: () => void
  tipoBeneficio?: TipoBeneficio | null
}

const VALORES_VAZIOS: TipoBeneficioFormValues = { codigo: '', nome: '', descricao: '', unidade_valor: '' }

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
            unidade_valor: tipoBeneficio.unidade_valor ?? '',
          }
        : VALORES_VAZIOS
    )
  }, [open, tipoBeneficio, reset])

  const onSubmit = async (dados: TipoBeneficioFormValues) => {
    try {
      if (emEdicao && tipoBeneficio) {
        await atualizarTipoBeneficio.mutateAsync({ id: tipoBeneficio.id, dados })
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
          <input className={inputClass} placeholder="Ex: PERCENTUAL" {...register('codigo')} />
          <FieldError message={errors.codigo?.message} />
        </div>

        <div>
          <FieldLabel>Nome</FieldLabel>
          <input className={inputClass} placeholder="Ex: Percentual (%)" {...register('nome')} />
          <FieldError message={errors.nome?.message} />
        </div>

        <div>
          <FieldLabel>Unidade do valor (opcional)</FieldLabel>
          <select className={selectClass} {...register('unidade_valor')}>
            <option value="">Nenhuma</option>
            {UNIDADES_VALOR_SUGERIDAS.map((unidade) => (
              <option key={unidade} value={unidade}>
                {unidade}
              </option>
            ))}
          </select>
          <FieldError message={errors.unidade_valor?.message} />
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

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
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
