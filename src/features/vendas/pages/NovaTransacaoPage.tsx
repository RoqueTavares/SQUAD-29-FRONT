import { useEffect, useState } from 'react'
import { useForm, useFieldArray, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle, IdCard, ShoppingCart, Trash2 } from 'lucide-react'
import { FieldError, FieldLabel, inputClass, selectClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { formatCurrency } from '@/lib/utils'
import { formatarCpf } from '@/lib/cpf'
import { useAppContext } from '@/context/AppContext'
import { useClienteIdentificado } from '@/context/ClienteIdentificadoContext'
import { useCanais, useLojas } from '@/hooks/useCadastros'
import { ProdutoAutocomplete } from '@/features/produtos/components/ProdutoAutocomplete'
import { useRegistrarCompra } from '../hooks/useVendas'
import {
  novaTransacaoFormSchema,
  type NovaTransacaoFormInput,
  type NovaTransacaoFormValues,
} from '../types'
import type { TransacaoCompra } from '../types'

const VALORES_VAZIOS: NovaTransacaoFormValues = {
  cliente_id: '',
  loja_id: '',
  canal_id: '',
  voucher_codigo: '',
  itens: [],
}

export default function NovaTransacaoPage() {
  const { showToast } = useToast()
  const { data: lojas = [] } = useLojas()
  const { data: canais = [] } = useCanais()
  const registrarCompra = useRegistrarCompra()
  const { vouchers, atualizarVoucher } = useAppContext()
  const { cliente, abrirModal } = useClienteIdentificado()
  const [ultimaVenda, setUltimaVenda] = useState<TransacaoCompra | null>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<NovaTransacaoFormInput, unknown, NovaTransacaoFormValues>({
    resolver: zodResolver(novaTransacaoFormSchema),
    defaultValues: VALORES_VAZIOS,
  })

  // F17: o cliente vem identificado por CPF (ClienteIdentificadoContext), não é mais escolhido
  // aqui num seletor.
  useEffect(() => {
    setValue('cliente_id', cliente?.id ?? '')
  }, [cliente, setValue])

  const { fields, append, remove } = useFieldArray({ control, name: 'itens' })

  // `useWatch` (em vez de `form.watch`) acompanha `reset()` corretamente — com `watch`, o total
  // ficava com o valor antigo depois de finalizar a compra, mesmo com o carrinho já vazio.
  const itensAtuais = useWatch({ control, name: 'itens' })
  const valorTotal = itensAtuais.reduce(
    (total, item) => total + (Number(item.quantidade) || 0) * (Number(item.valor_unitario) || 0),
    0
  )

  const lojasAtivas = lojas.filter((loja) => loja.status === 'Ativo')
  const canaisAtivos = canais.filter((canal) => canal.status === 'Ativo')

  const onSubmit = async (dados: NovaTransacaoFormValues) => {
    const codigoVoucher = dados.voucher_codigo?.trim() || null
    const voucherExistente = codigoVoucher
      ? vouchers.find((voucher) => voucher.codigo.toLowerCase() === codigoVoucher.toLowerCase())
      : undefined

    if (voucherExistente && voucherExistente.status !== 'Disponível') {
      showToast('Este voucher não está disponível para utilização.', 'error')
      return
    }

    try {
      const venda = await registrarCompra.mutateAsync({
        cliente_id: dados.cliente_id,
        loja_id: dados.loja_id,
        canal_id: dados.canal_id,
        voucher_codigo: codigoVoucher,
        itens: dados.itens,
      })
      if (voucherExistente) atualizarVoucher(voucherExistente.id, { status: 'Utilizado' })
      setUltimaVenda(venda)
      showToast('Compra finalizada com sucesso.')
      reset(VALORES_VAZIOS)
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  if (!cliente) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-10 text-center">
          <IdCard className="h-10 w-10 text-amber-500" />
          <div>
            <p className="text-sm font-semibold text-amber-900">Nenhum cliente identificado</p>
            <p className="mt-1 text-sm text-amber-700">
              Identifique o cliente pelo CPF antes de registrar uma venda.
            </p>
          </div>
          <button
            type="button"
            onClick={abrirModal}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Identificar cliente
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Nova Venda</h1>
        <p className="mt-1 text-sm text-slate-400">
          Registre uma transação de compra, validando o voucher informado (quando houver).
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between gap-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
          <div className="flex items-center gap-2 text-green-800">
            <IdCard className="h-4 w-4 flex-shrink-0" />
            <span className="text-sm font-medium">{cliente.nome}</span>
            <span className="text-sm text-green-600">— {formatarCpf(cliente.cpf)}</span>
          </div>
          <button
            type="button"
            onClick={abrirModal}
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Trocar cliente
          </button>
        </div>
        <FieldError message={errors.cliente_id?.message} />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            placeholder="Ex: VCH-APROVADO"
            {...register('voucher_codigo')}
          />
          <FieldError message={errors.voucher_codigo?.message} />
        </div>

        <div className="space-y-3">
          <FieldLabel>Adicionar produto</FieldLabel>
          <ProdutoAutocomplete
            onSelecionar={(produto) =>
              append({
                produto_id: produto.id,
                descricao: produto.nome,
                quantidade: 1,
                valor_unitario: produto.preco,
              })
            }
          />
        </div>

        <div className="space-y-3">
          <FieldLabel>Itens da compra</FieldLabel>
          <FieldError message={errors.itens?.message} />

          {fields.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-200 px-6 py-8 text-center">
              <p className="text-sm text-slate-400">Carrinho vazio. Busque um produto acima para adicionar.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid grid-cols-1 items-center gap-3 rounded-xl border border-slate-200 p-3 md:grid-cols-[1fr_auto_auto_auto]"
                >
                  <p className="truncate text-sm font-medium text-slate-900">{itensAtuais[index]?.descricao}</p>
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
                    aria-label="Remover item"
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-all hover:border-red-200 hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-400">Valor total</p>
            <p className="text-lg font-bold text-slate-900">{formatCurrency(valorTotal)}</p>
          </div>
          <button
            type="submit"
            disabled={isSubmitting || fields.length === 0}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ShoppingCart size={15} />
            {isSubmitting ? 'Finalizando…' : 'Finalizar compra'}
          </button>
        </div>
      </form>

      {ultimaVenda && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <p className="font-semibold">Última compra finalizada</p>
            <p className="mt-1">
              Transação <span className="font-mono">{ultimaVenda.id}</span> — total {formatCurrency(ultimaVenda.valor_total)}
              {ultimaVenda.desconto > 0 && (
                <>
                  {' '}
                  — desconto {formatCurrency(ultimaVenda.desconto)} — valor final{' '}
                  <span className="font-semibold">{formatCurrency(ultimaVenda.valor_final)}</span>
                </>
              )}
            </p>
          </div>

          {ultimaVenda.voucher && (
            <div
              className={
                ultimaVenda.voucher.aceito
                  ? 'rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800'
                  : 'rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800'
              }
            >
              <p className="flex items-center gap-2 font-semibold">
                {!ultimaVenda.voucher.aceito && <AlertTriangle className="h-4 w-4 flex-shrink-0" />}
                Voucher <span className="font-mono">{ultimaVenda.voucher.codigo}</span>{' '}
                {ultimaVenda.voucher.aceito ? 'aceito' : 'rejeitado'}
              </p>
              {!ultimaVenda.voucher.aceito && ultimaVenda.voucher.motivos.length > 0 && (
                <ul className="mt-1 list-inside list-disc">
                  {ultimaVenda.voucher.motivos.map((motivo) => (
                    <li key={motivo.codigo}>{motivo.mensagem}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
