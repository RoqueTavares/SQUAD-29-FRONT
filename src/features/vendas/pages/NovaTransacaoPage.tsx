import { useEffect, useState } from 'react'
import { useForm, useFieldArray, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { CircleAlert, CircleCheck, IdCard, ShoppingCart, Trash2 } from 'lucide-react'
import { FieldError, FieldLabel, inputClass, selectClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { formatCurrency } from '@/lib/utils'
import { formatarCpf } from '@/lib/cpf'
import { useAppContext } from '@/context/AppContext'
import { useClienteIdentificado } from '@/context/ClienteIdentificadoContext'
import { useCanais, useLojas } from '@/hooks/useCadastros'
import { ProdutoAutocomplete } from '@/features/produtos/components/ProdutoAutocomplete'
import { useValidarVoucher } from '@/features/vouchers/hooks/useVouchers'
import { mensagemDoMotivo } from '@/features/vouchers/motivos'
import type { ResultadoValidacaoVoucher } from '@/features/vouchers/types'
import { ResultadoCompra } from '../components/ResultadoCompra'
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

const ERRO_GENERICO_COMPRA = 'Ocorreu um erro inesperado. Confira os dados e tente novamente.'

/**
 * Sem resposta do servidor é erro de rede. O 400 pode apontar vários campos, então volta uma lista.
 * Nunca mostra o texto técnico do axios ("Request failed with status code ...").
 */
function mensagensErroCompra(error: unknown): string[] {
  if (!isAxiosError(error)) return [getErrorMessage(error, ERRO_GENERICO_COMPRA)]
  if (!error.response) return ['Não foi possível conectar ao servidor. Confira a conexão e tente novamente.']

  const dados = error.response.data as { erros?: Array<{ mensagem?: string }> } | undefined
  const mensagens = dados?.erros?.flatMap((erro) => (erro.mensagem ? [erro.mensagem] : [])) ?? []
  if (mensagens.length > 0) return mensagens

  const mensagem = getErrorMessage(error, ERRO_GENERICO_COMPRA)
  return [mensagem === error.message ? ERRO_GENERICO_COMPRA : mensagem]
}

/** Voucher aprovado por POST /vouchers/validar, junto do carrinho e canal usados na validação. */
type VoucherValidado = ResultadoValidacaoVoucher & { valor_base: number; canal_id: string }

function textoBeneficio({ beneficio }: ResultadoValidacaoVoucher) {
  if (beneficio?.valor_beneficio == null) return null
  return beneficio.unidade_valor === 'Percentual'
    ? `${beneficio.valor_beneficio}% de desconto`
    : `${formatCurrency(beneficio.valor_beneficio)} de desconto`
}

export default function NovaTransacaoPage() {
  const { showToast } = useToast()
  const { data: lojas = [] } = useLojas()
  const { data: canais = [] } = useCanais()
  const registrarCompra = useRegistrarCompra()
  const validarVoucher = useValidarVoucher()
  const { vouchers, atualizarVoucher } = useAppContext()
  const { cliente, abrirModal } = useClienteIdentificado()
  const [compraFinalizada, setCompraFinalizada] = useState<{
    compra: TransacaoCompra
    clienteNome: string
  } | null>(null)
  const [errosCompra, setErrosCompra] = useState<string[]>([])
  const [codigoVoucher, setCodigoVoucher] = useState('')
  const [voucher, setVoucher] = useState<VoucherValidado | null>(null)
  const [motivosRecusa, setMotivosRecusa] = useState<string[]>([])
  const [avisoVoucher, setAvisoVoucher] = useState<string | null>(null)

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
  // O voucher é do cliente: trocar o cliente descarta o que estava aplicado.
  useEffect(() => {
    setValue('cliente_id', cliente?.id ?? '')
    setVoucher(null)
    setMotivosRecusa([])
    setAvisoVoucher(null)
    setCodigoVoucher('')
    setErrosCompra([])
  }, [cliente, setValue])

  const { fields, append, remove } = useFieldArray({ control, name: 'itens' })

  // `useWatch` (em vez de `form.watch`) acompanha `reset()` corretamente — com `watch`, o total
  // ficava com o valor antigo depois de finalizar a compra, mesmo com o carrinho já vazio.
  const itensAtuais = useWatch({ control, name: 'itens' })
  const valorTotal = itensAtuais.reduce(
    (total, item) => total + (Number(item.quantidade) || 0) * (Number(item.valor_unitario) || 0),
    0
  )

  const lojaId = useWatch({ control, name: 'loja_id' })
  const canalId = useWatch({ control, name: 'canal_id' })

  // O desconto foi calculado para um carrinho e um canal: se mudarem, o voucher precisa ser
  // validado de novo (o valor mínimo ou o canal podem deixar de ser atendidos).
  useEffect(() => {
    if (voucher && (voucher.valor_base !== valorTotal || voucher.canal_id !== canalId)) {
      setVoucher(null)
      setAvisoVoucher('O carrinho ou o canal mudou. Clique em Aplicar para validar o voucher de novo.')
    }
  }, [voucher, valorTotal, canalId])

  const lojasAtivas = lojas.filter((loja) => loja.status === 'Ativo')
  const canaisAtivos = canais.filter((canal) => canal.status === 'Ativo')

  const podeAplicarVoucher = codigoVoucher.trim() !== '' && canalId !== '' && fields.length > 0

  const aplicarVoucher = async () => {
    if (!cliente || !podeAplicarVoucher) return
    setAvisoVoucher(null)
    try {
      const resultado = await validarVoucher.mutateAsync({
        codigo: codigoVoucher.trim(),
        cliente_id: cliente.id,
        loja_id: lojaId,
        canal_id: canalId,
        valor_total: valorTotal,
      })
      if (resultado.aprovado) {
        setVoucher({ ...resultado, valor_base: valorTotal, canal_id: canalId })
        setMotivosRecusa([])
      } else {
        setVoucher(null)
        setMotivosRecusa(resultado.motivos.map(mensagemDoMotivo))
      }
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  const removerVoucher = () => {
    setVoucher(null)
    setMotivosRecusa([])
    setAvisoVoucher(null)
    setCodigoVoucher('')
  }

  const onSubmit = async (dados: NovaTransacaoFormValues) => {
    if (codigoVoucher.trim() && !voucher) {
      showToast('Aplique o voucher ou remova o código antes de finalizar a compra.', 'error')
      return
    }
    // A compra revalida o voucher (como o POST /transacoes real): entre o "Aplicar" e o
    // "Finalizar" ele pode ter sido usado em outra venda — aí vem rejeitado dentro da resposta.
    const codigoAplicado = voucher?.codigo ?? null
    const voucherDoPainel = codigoAplicado
      ? vouchers.find((v) => v.codigo.toLowerCase() === codigoAplicado.toLowerCase())
      : undefined

    setErrosCompra([])
    try {
      const venda = await registrarCompra.mutateAsync({
        cliente_id: dados.cliente_id,
        loja_id: dados.loja_id,
        canal_id: dados.canal_id,
        voucher_codigo: codigoAplicado,
        itens: dados.itens,
      })
      // O painel (DashboardPage) ainda conta os vouchers do AppContext.
      if (voucherDoPainel && venda.voucher?.aceito) {
        atualizarVoucher(voucherDoPainel.id, { status: 'Utilizado' })
      }
      setCompraFinalizada({ compra: venda, clienteNome: cliente?.nome ?? '' })
    } catch (error) {
      // O formulário continua preenchido, para o operador corrigir ou tentar de novo.
      setErrosCompra(mensagensErroCompra(error))
    }
  }

  // Limpa só aqui, com o formulário fora da tela: resetar no mesmo instante em que ele sai da tela
  // faz o item da venda anterior voltar para o carrinho. O cliente continua identificado.
  const iniciarNovaVenda = () => {
    reset({ ...VALORES_VAZIOS, cliente_id: cliente?.id ?? '' })
    removerVoucher()
    setCompraFinalizada(null)
  }

  if (compraFinalizada) {
    return (
      <ResultadoCompra
        compra={compraFinalizada.compra}
        clienteNome={compraFinalizada.clienteNome}
        onNovaVenda={iniciarNovaVenda}
      />
    )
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
          <FieldLabel>Voucher (opcional)</FieldLabel>
          <div className="flex gap-2">
            <input
              className={`${inputClass} font-mono uppercase disabled:bg-slate-50 disabled:text-slate-500`}
              placeholder="Ex: VCH-APROVADO"
              aria-label="Código do voucher"
              value={codigoVoucher}
              disabled={voucher !== null}
              onChange={(e) => {
                setCodigoVoucher(e.target.value)
                setMotivosRecusa([])
                setAvisoVoucher(null)
              }}
              onKeyDown={(e) => {
                // Enter aplica o voucher em vez de enviar o formulário da venda.
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void aplicarVoucher()
                }
              }}
            />
            {voucher ? (
              <button
                type="button"
                onClick={removerVoucher}
                className="flex-shrink-0 rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-600 transition-all hover:bg-red-50"
              >
                Remover
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void aplicarVoucher()}
                disabled={!podeAplicarVoucher || validarVoucher.isPending}
                className="flex-shrink-0 rounded-lg bg-slate-800 px-4 text-sm font-semibold text-white transition-all hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {validarVoucher.isPending ? 'Validando…' : 'Aplicar'}
              </button>
            )}
          </div>

          {!voucher && codigoVoucher.trim() !== '' && !podeAplicarVoucher && (
            <p className="mt-1 text-xs text-slate-500">
              Selecione o canal e adicione ao menos um item para aplicar o voucher.
            </p>
          )}

          {voucher && (
            <div className="mt-3 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
              <CircleCheck className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <div>
                <p className="font-semibold">
                  Voucher {voucher.codigo} aplicado
                  {textoBeneficio(voucher) && ` — ${textoBeneficio(voucher)}`}
                </p>
                <p className="mt-0.5 text-green-700">Desconto de {formatCurrency(voucher.desconto)}</p>
              </div>
            </div>
          )}

          {motivosRecusa.length > 0 && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <CircleAlert className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <div>
                <p className="font-semibold">Voucher não aplicado</p>
                <ul className="mt-0.5 space-y-0.5 text-red-700">
                  {motivosRecusa.map((motivo) => (
                    <li key={motivo}>{motivo}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {avisoVoucher && <p className="mt-2 text-xs text-amber-700">{avisoVoucher}</p>}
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

        {errosCompra.length > 0 && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <div>
              <p className="font-semibold">Não foi possível registrar a compra</p>
              <ul className="mt-0.5 space-y-0.5 text-red-700">
                {errosCompra.map((mensagem) => (
                  <li key={mensagem}>{mensagem}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            {voucher && (
              <div className="mb-1 space-y-0.5 text-xs text-slate-500">
                <p>
                  Subtotal <span className="text-slate-700">{formatCurrency(valorTotal)}</span>
                </p>
                <p className="text-green-700">
                  Desconto ({voucher.codigo}) <span>− {formatCurrency(voucher.desconto)}</span>
                </p>
              </div>
            )}
            <p className="text-xs text-slate-400">Valor total</p>
            <p className="text-lg font-bold text-slate-900">
              {formatCurrency(voucher ? voucher.valor_final : valorTotal)}
            </p>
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
    </div>
  )
}
