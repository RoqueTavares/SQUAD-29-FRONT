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
  textareaClass,
} from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useAtualizarTipoBeneficio, useCriarTipoBeneficio } from '@/hooks/useCadastros'
import {
  tipoBeneficioFormSchema,
  UNIDADES_VALOR,
  type TipoBeneficio,
  type TipoBeneficioFormValues,
} from '../types'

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

export function TipoBeneficioFormDialog({ open, onClose, tipoBeneficio }: TipoBeneficioFormDialogProps) {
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
    // A API rejeita string vazia em unidadeValor: omite o campo quando não houver unidade.
    const payload = {
      ...dados,
      descricao: dados.descricao?.trim() || undefined,
      unidadeValor: dados.unidadeValor || undefined,
    }
    try {
      if (emEdicao && tipoBeneficio) {
        await atualizarTipoBeneficio.mutateAsync({
          id: tipoBeneficio.id,
          dados: {
            nome: payload.nome,
            descricao: payload.descricao,
            unidadeValor: payload.unidadeValor,
            ativo: payload.ativo,
          },
        })
        showToast('Tipo de benefício atualizado com sucesso.')
      } else {
        await criarTipoBeneficio.mutateAsync(payload)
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
          <FieldLabel htmlFor="tb-codigo">Código</FieldLabel>
          {/* readOnly (e não disabled): campo desabilitado chega como undefined no submit do RHF. */}
          <input
            id="tb-codigo"
            className={inputClass}
            placeholder="Ex: DESCONTO_PERCENTUAL"
            maxLength={50}
            readOnly={emEdicao}
            {...register('codigo')}
          />
          <FieldError message={errors.codigo?.message} />
          {emEdicao && <p className="mt-1 text-xs text-slate-400">O código não pode ser alterado após o cadastro.</p>}
        </div>

        <div>
          <FieldLabel htmlFor="tb-nome">Nome</FieldLabel>
          <input
            id="tb-nome"
            className={inputClass}
            placeholder="Ex: Desconto percentual"
            maxLength={200}
            {...register('nome')}
          />
          <FieldError message={errors.nome?.message} />
        </div>

        <div>
          <FieldLabel htmlFor="tb-unidade">Unidade de valor</FieldLabel>
          <select id="tb-unidade" className={selectClass} {...register('unidadeValor')}>
            <option value="">Sem unidade</option>
            {UNIDADES_VALOR.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-400">
            Define como o valor da campanha é interpretado (porcentagem ou valor em reais).
          </p>
        </div>

        <div>
          <FieldLabel htmlFor="tb-descricao">Descrição (opcional)</FieldLabel>
          <textarea
            id="tb-descricao"
            rows={3}
            className={textareaClass}
            placeholder="Descreva como este benefício funciona…"
            {...register('descricao')}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="tb-ativo"
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
            {...register('ativo')}
          />
          <label htmlFor="tb-ativo" className="text-sm font-medium text-slate-700">
            Ativo
          </label>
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
