import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock } from 'lucide-react'
import { CurrencyInput } from '@/components/common/CurrencyInput'
import { ScreenState } from '@/components/common/ScreenState'
import { FieldError, FieldLabel, inputClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useCanais } from '@/hooks/useCadastros'
import { useRestricao, useSalvarRestricao } from '../hooks/useRestricoes'
import {
  restricaoFormSchema,
  type RestricaoFormInput,
  type RestricaoFormValues,
} from '../types'

const VALORES_VAZIOS: RestricaoFormValues = {
  valor_minimo: 0,
  limite_uso_cliente: 1,
  data_inicio_validade: '',
  data_fim_validade: '',
  canais: [],
}

interface RestricoesTabProps {
  campanhaId: string
  /** F14: fica só leitura depois da publicação (Rascunho/Aguardando análise são os únicos status editáveis). */
  editavel: boolean
  /** Controlado pelo botão "Editar" do cabeçalho (CampanhaDetalhes) — não existe outro aqui na aba. */
  editando: boolean
  onCancelar: () => void
  onSalvo: () => void
}

export function RestricoesTab({ campanhaId, editavel, editando, onCancelar, onSalvo }: RestricoesTabProps) {
  const {
    data: restricao,
    isLoading: carregandoRestricao,
    isFetching: buscandoRestricao,
    isError: erroRestricao,
    error: erroRestricaoDetalhe,
    refetch: recarregarRestricao,
  } = useRestricao(campanhaId)
  const {
    data: canais = [],
    isLoading: carregandoCanais,
    isFetching: buscandoCanais,
    isError: erroCanais,
    error: erroCanaisDetalhe,
    refetch: recarregarCanais,
  } = useCanais()
  const salvarRestricao = useSalvarRestricao(campanhaId)
  const { showToast } = useToast()

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RestricaoFormInput, unknown, RestricaoFormValues>({
    resolver: zodResolver(restricaoFormSchema),
    defaultValues: VALORES_VAZIOS,
  })

  useEffect(() => {
    if (!restricao) {
      reset(VALORES_VAZIOS)
      return
    }
    reset({
      valor_minimo: restricao.valor_minimo ?? 0,
      limite_uso_cliente: restricao.limite_uso_cliente ?? 1,
      data_inicio_validade: restricao.data_inicio_validade ?? '',
      data_fim_validade: restricao.data_fim_validade ?? '',
      canais: restricao.canais,
    })
  }, [restricao, reset])

  const canalIds = watch('canais')
  const toggleCanal = (canalId: string) => {
    setValue(
      'canais',
      canalIds.includes(canalId) ? canalIds.filter((id) => id !== canalId) : [...canalIds, canalId],
      { shouldDirty: true }
    )
  }

  const cancelar = () => {
    reset(
      restricao
        ? {
            valor_minimo: restricao.valor_minimo ?? 0,
            limite_uso_cliente: restricao.limite_uso_cliente ?? 1,
            data_inicio_validade: restricao.data_inicio_validade ?? '',
            data_fim_validade: restricao.data_fim_validade ?? '',
            canais: restricao.canais,
          }
        : VALORES_VAZIOS
    )
    onCancelar()
  }

  const onSubmit = async (dados: RestricaoFormValues) => {
    try {
      await salvarRestricao.mutateAsync(dados)
      showToast('Restrições salvas com sucesso.')
      onSalvo()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  const camposDesabilitados = !editando

  if (carregandoRestricao || carregandoCanais) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <ScreenState type="loading" title="Carregando restrições…" />
      </div>
    )
  }

  if (erroRestricao || erroCanais) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <ScreenState
          type="error"
          title="Não foi possível carregar as restrições"
          description={getErrorMessage(erroRestricao ? erroRestricaoDetalhe : erroCanaisDetalhe)}
          onRetry={() => void Promise.all([recarregarRestricao(), recarregarCanais()])}
          retrying={buscandoRestricao || buscandoCanais}
        />
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-lg font-semibold text-slate-900">Restrições de uso</h2>
        {!editavel && (
          <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Lock className="h-3.5 w-3.5" />
            Só leitura após a publicação
          </span>
        )}
      </div>
      <p className="mb-6 text-sm text-slate-400">
        {editavel
          ? 'Defina as restrições para liberar a aprovação da campanha. Clique em "Editar" para alterar.'
          : 'As restrições não podem mais ser alteradas: a campanha já foi decidida/publicada.'}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <FieldLabel>Valor mínimo de compra</FieldLabel>
            <Controller
              control={control}
              name="valor_minimo"
              render={({ field }) => (
                <CurrencyInput
                  id="valor_minimo"
                  value={field.value}
                  onChange={field.onChange}
                  disabled={camposDesabilitados}
                />
              )}
            />
            <FieldError message={errors.valor_minimo?.message} />
          </div>

          <div>
            <FieldLabel>Limite de uso por cliente</FieldLabel>
            <input
              id="limite_uso_cliente"
              type="number"
              min={1}
              className={inputClass}
              disabled={camposDesabilitados}
              {...register('limite_uso_cliente', { valueAsNumber: true })}
            />
            <FieldError message={errors.limite_uso_cliente?.message} />
          </div>

          <div>
            <FieldLabel>Início da validade</FieldLabel>
            <input
              id="data_inicio_validade"
              type="date"
              className={inputClass}
              disabled={camposDesabilitados}
              {...register('data_inicio_validade')}
            />
            <FieldError message={errors.data_inicio_validade?.message} />
          </div>

          <div>
            <FieldLabel>Fim da validade</FieldLabel>
            <input
              id="data_fim_validade"
              type="date"
              className={inputClass}
              disabled={camposDesabilitados}
              {...register('data_fim_validade')}
            />
            <FieldError message={errors.data_fim_validade?.message} />
          </div>
        </div>

        <div>
          <FieldLabel>Canais permitidos</FieldLabel>
          <p className="mb-2 text-xs text-slate-400">Nenhum selecionado = todos os canais são permitidos.</p>
          <div className="flex flex-wrap gap-2">
            {canais.map((canal) => {
              const ativo = canalIds.includes(canal.id)
              return (
                <button
                  key={canal.id}
                  type="button"
                  disabled={camposDesabilitados}
                  onClick={() => toggleCanal(canal.id)}
                  className={cn(
                    'rounded-lg border px-3.5 py-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-60',
                    ativo
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-blue-300'
                  )}
                >
                  {canal.nome}
                </button>
              )
            })}
          </div>
          <FieldError message={errors.canais?.message} />
        </div>

        {editando && (
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={cancelar}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Salvando…' : 'Salvar restrições'}
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
