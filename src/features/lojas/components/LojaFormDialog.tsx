import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/common/Modal'
import { FieldError, FieldLabel, inputClass, selectClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { ESTADOS_BRASIL } from '@/lib/constants'
import { useAtualizarLoja, useCriarLoja } from '@/hooks/useCadastros'
import { GRUPOS_LOJAS_MOCK, lojaFormSchema, type Loja, type LojaFormValues } from '../types'

interface LojaFormDialogProps {
  open: boolean
  onClose: () => void
  loja?: Loja | null
}

const VALORES_VAZIOS: LojaFormValues = { nome: '', grupo_lojas_id: '', cidade: '', uf: '' }

export function LojaFormDialog({ open, onClose, loja }: LojaFormDialogProps) {
  const { showToast } = useToast()
  const criarLoja = useCriarLoja()
  const atualizarLoja = useAtualizarLoja()
  const emEdicao = !!loja

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LojaFormValues>({ resolver: zodResolver(lojaFormSchema), defaultValues: VALORES_VAZIOS })

  useEffect(() => {
    if (!open) return
    reset(
      loja
        ? { nome: loja.nome, grupo_lojas_id: loja.grupo_lojas_id, cidade: loja.cidade, uf: loja.uf }
        : VALORES_VAZIOS
    )
  }, [open, loja, reset])

  const onSubmit = async (dados: LojaFormValues) => {
    try {
      if (emEdicao && loja) {
        await atualizarLoja.mutateAsync({ id: loja.id, dados })
        showToast('Loja atualizada com sucesso.')
      } else {
        await criarLoja.mutateAsync(dados)
        showToast('Loja cadastrada com sucesso.')
      }
      onClose()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={emEdicao ? 'Editar loja' : 'Nova loja'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <FieldLabel>Nome da loja</FieldLabel>
          <input
            className={inputClass}
            placeholder="Ex: Loja Shopping Jardins"
            {...register('nome')}
          />
          <FieldError message={errors.nome?.message} />
        </div>

        <div>
          <FieldLabel>Grupo de lojas</FieldLabel>
          <select className={selectClass} {...register('grupo_lojas_id')}>
            <option value="" disabled>
              Selecione um grupo
            </option>
            {GRUPOS_LOJAS_MOCK.map((grupo) => (
              <option key={grupo.id} value={grupo.id}>
                {grupo.nome}
              </option>
            ))}
          </select>
          <FieldError message={errors.grupo_lojas_id?.message} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>Cidade</FieldLabel>
            <input className={inputClass} placeholder="Ex: São Paulo" {...register('cidade')} />
            <FieldError message={errors.cidade?.message} />
          </div>
          <div>
            <FieldLabel>UF</FieldLabel>
            <select className={selectClass} {...register('uf')}>
              <option value="" disabled>
                UF
              </option>
              {ESTADOS_BRASIL.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
            <FieldError message={errors.uf?.message} />
          </div>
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
