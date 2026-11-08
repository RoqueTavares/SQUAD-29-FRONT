import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { Modal } from '@/components/common/Modal'
import { FieldError, FieldLabel, inputClass, selectClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useAtualizarLoja, useCriarLoja } from '@/hooks/useCadastros'
import { lojaFormSchema, type Loja, type LojaFormValues } from '../types'
import { listarGruposLojas } from '../services/gruposLojas.service'

interface LojaFormDialogProps {
  open: boolean
  onClose: () => void
  loja?: Loja | null
}

const VALORES_VAZIOS: LojaFormValues = { nome: '', grupoId: '', cnpj: '', status: '' }

export function LojaFormDialog({ open, onClose, loja }: LojaFormDialogProps) {
  const { showToast } = useToast()
  const criarLoja = useCriarLoja()
  const atualizarLoja = useAtualizarLoja()
  const emEdicao = !!loja

  const { data: grupos = [] } = useQuery({
    queryKey: ['grupos-lojas'],
    queryFn: listarGruposLojas,
  })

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
        ? { nome: loja.nome, grupoId: loja.grupoId, cnpj: loja.cnpj ?? '', status: loja.status }
        : VALORES_VAZIOS
    )
  }, [open, loja, reset])

  const onSubmit = async (dados: LojaFormValues) => {
    try {
      const payload = { ...dados, cnpj: dados.cnpj || undefined }
      if (emEdicao && loja) {
        await atualizarLoja.mutateAsync({ id: loja.id, dados: payload })
        showToast('Loja atualizada com sucesso.')
      } else {
        await criarLoja.mutateAsync(payload)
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
          <select className={selectClass} {...register('grupoId')} disabled={emEdicao}>
            <option value="" disabled>
              Selecione um grupo
            </option>
            {grupos.map((grupo) => (
              <option key={grupo.id} value={grupo.id}>
                {grupo.nome}
              </option>
            ))}
          </select>
          <FieldError message={errors.grupoId?.message} />
        </div>

        <div>
          <FieldLabel>CNPJ (opcional)</FieldLabel>
          <input
            className={inputClass}
            placeholder="00.000.000/0000-00"
            {...register('cnpj')}
          />
          <FieldError message={errors.cnpj?.message} />
        </div>

        <div>
          <FieldLabel>Status</FieldLabel>
          <input
            className={inputClass}
            placeholder="Ex: Ativo"
            {...register('status')}
          />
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
