import { marcarVoucherComoUtilizado, validarVoucher } from '@/features/vouchers/services/vouchers.service'
import { mensagemDoMotivo } from '@/features/vouchers/motivos'
import type { RegistrarCompraDto, TransacaoCompra } from '../types'

// MOCK: backend ainda não expõe nenhum endpoint do Serviço de Vendas (ver
// docs/CONTEXTO_SISTEMA.md do repositório SQUAD-29-BACK — só há scaffolding de pastas para
// Vendas). Quando existir, trocar o corpo desta função por
// `api.post<TransacaoCompra>('/vendas', dados)`, mantendo a mesma assinatura.
let transacoes: TransacaoCompra[] = []

function aguardar(ms = 500) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function gerarId() {
  return Math.random().toString(36).slice(2, 10)
}

export async function registrarCompra(dados: RegistrarCompraDto): Promise<TransacaoCompra> {
  await aguardar()

  const valorItens = dados.itens.reduce((total, item) => total + item.quantidade * item.valor_unitario, 0)
  const id = gerarId()

  // O voucher já foi validado no checkout, mas a venda valida de novo (como o backend fará): entre
  // o "Aplicar" e o "Finalizar" ele pode ter sido usado em outra compra.
  let voucherId: string | null = null
  let desconto = 0
  if (dados.voucher_codigo) {
    const resultado = await validarVoucher({
      codigo: dados.voucher_codigo,
      cliente_id: dados.cliente_id,
      loja_id: dados.loja_id,
      canal_id: dados.canal_id,
      valor_compra: valorItens,
    })
    if (!resultado.aprovado) throw new Error(mensagemDoMotivo(resultado.motivos[0]))
    voucherId = resultado.voucher_id
    desconto = resultado.desconto
    marcarVoucherComoUtilizado(voucherId, id)
  }

  const nova: TransacaoCompra = {
    id,
    cliente_id: dados.cliente_id,
    loja_id: dados.loja_id,
    canal_id: dados.canal_id,
    voucher_id: voucherId,
    valor_total: Math.round((valorItens - desconto) * 100) / 100,
    desconto,
    data_transacao: new Date().toISOString(),
    itens: dados.itens,
  }

  transacoes = [...transacoes, nova]
  return nova
}
