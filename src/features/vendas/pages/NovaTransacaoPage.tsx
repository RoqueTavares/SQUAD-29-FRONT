import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { FieldError, FieldLabel, inputClass, selectClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { formatCurrency } from '@/lib/utils'
import { useCanais, useLojas } from '@/hooks/useCadastros'
import { useRegistrarCompra } from '../hooks/useVendas'
import { CLIENTES_MOCK, novaTransacaoFormSchema, type NovaTransacaoFormValues } from '../types'
import type { TransacaoCompra } from '../types'

const ITEM_VAZIO = { descricao: '', quantidade: 1, valor_unitario: 0 }

const VALORES_VAZIOS: NovaTransacaoFormValues = {
  cliente_id: '',
  loja_id: '',
  canal_id: '',
  voucher_codigo: '',
  itens: [ITEM_VAZIO],
}

export default function NovaTransacaoPage() {
  const { showToast } = useToast()
  const { data: lojas = [] } = useLojas()
  const { data: canais = [] } = useCanais()
  const registrarCompra = useRegistrarCompra()
  const [ultimaVenda, setUltimaVenda] = useState<TransacaoCompra | null>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NovaTransacaoFormValues>({
    resolver: zodResolver(novaTransacaoFormSchema),
    defaultValues: VALORES_VAZIOS,
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'itens' })

  const itensAtuais = watch('itens')
  const valorTotal = itensAtuais.reduce(
    (total, item) => total + (Number(item.quantidade) || 0) * (Number(item.valor_unitario) || 0),
    0
  )

  const lojasAtivas = lojas.filter((loja) => loja.status === 'Ativo')
  const canaisAtivos = canais.filter((canal) => canal.status === 'Ativo')

  const onSubmit = async (dados: NovaTransacaoFormValues) => {
    try {
      const venda = await registrarCompra.mutateAsync({
        cliente_id: dados.cliente_id,
        loja_id: dados.loja_id,
        canal_id: dados.canal_id,
        voucher_codigo: dados.voucher_codigo?.trim() || null,
        itens: dados.itens,
      })
      setUltimaVenda(venda)
      showToast('Venda registrada com sucesso.')
      reset(VALORES_VAZIOS)
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Nova Venda</h1>
        <p className="mt-1 text-sm text-slate-500">
          Registre uma transação de compra, validando o voucher informado (quando houver).
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <FieldLabel>Cliente</FieldLabel>
            <select className={selectClass} {...register('cliente_id')}>
              <option value="" disabled>
                Selecione o cliente
              </option>
              {CLIENTES_MOCK.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nome} — {cliente.cpf}
                </option>
              ))}
            </select>
            <FieldError message={errors.cliente_id?.message} />
          </div>

          <div>
            <FieldLabel>Loja</FieldLabel>
            <select className={selectClass} {...register('loja_id')}>
              <option value="" disabled>
                Selecione a loja
              </option>
              {lojasAtivas.map((loja) => (
                <option key={loja.id} value={loja.id}>
                  {loja.nome}
                </option>
              ))}
            </select>
            <FieldError message={errors.loja_id?.message} />
          </div>

          <div>
            <FieldLabel>Canal</FieldLabel>
            <select className={selectClass} {...register('canal_id')}>
              <option value="" disabled>
                Selecione o canal
              </option>
              {canaisAtivos.map((canal) => (
                <option key={canal.id} value={canal.id}>
                  {canal.nome}
                </option>
              ))}
            </select>
            <FieldError message={errors.canal_id?.message} />
          </div>
        </div>

        <div>
          <FieldLabel>Código do voucher (opcional)</FieldLabel>
          <input
            className={inputClass}
            placeholder="Ex: VCH-001"
            {...register('voucher_codigo')}
          />
          <FieldError message={errors.voucher_codigo?.message} />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <FieldLabel>Itens da compra</FieldLabel>
            <button
              type="button"
              onClick={() => append(ITEM_VAZIO)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-blue-200 hover:text-blue-600"
            >
              <Plus size={13} />
              Adicionar item
            </button>
          </div>
          <FieldError message={errors.itens?.message} />

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-3 md:grid-cols-[1fr_auto_auto_auto]">
                <div>
                  <input
                    className={inputClass}
                    placeholder="Descrição do item"
                    {...register(`itens.${index}.descricao` as const)}
                  />
                  <FieldError message={errors.itens?.[index]?.descricao?.message} />
                </div>
                <div className="w-24">
                  <input
                    type="number"
                    min={1}
                    className={inputClass}
                    placeholder="Qtd."
                    {...register(`itens.${index}.quantidade` as const)}
                  />
                  <FieldError message={errors.itens?.[index]?.quantidade?.message} />
                </div>
                <div className="w-32">
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    className={inputClass}
                    placeholder="Valor unit."
                    {...register(`itens.${index}.valor_unitario` as const)}
                  />
                  <FieldError message={errors.itens?.[index]?.valor_unitario?.message} />
                </div>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  disabled={fields.length === 1}
                  aria-label="Remover item"
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-all hover:border-red-200 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-500">Valor total</p>
            <p className="text-lg font-bold text-slate-900">{formatCurrency(valorTotal)}</p>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 disabled:opacity-60"
          >
            <ShoppingCart size={15} />
            {isSubmitting ? 'Registrando…' : 'Registrar venda'}
          </button>
        </div>
      </form>

      {ultimaVenda && (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <p className="font-semibold">Última venda registrada</p>
          <p className="mt-1">
            Transação <span className="font-mono">{ultimaVenda.id}</span> — {formatCurrency(ultimaVenda.valor_total)}
            {ultimaVenda.voucher_id && ' — voucher aplicado'}
          </p>
        </div>
      )}
    </div>
  )
}
