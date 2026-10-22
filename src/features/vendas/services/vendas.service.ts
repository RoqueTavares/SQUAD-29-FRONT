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

  // Simulação simplificada do MotorDeRegras (seção 5 do CONTEXTO_SISTEMA.md): até o cadastro
  // real de Vouchers existir, só aceita códigos no padrão "VCH-000" já usado como exemplo nas
  // telas de Aprovação/Vouchers do projeto.
  if (dados.voucher_codigo && !/^VCH-\d+$/i.test(dados.voucher_codigo.trim())) {
    throw new Error('Voucher inválido ou expirado para esta compra.')
  }

  const itens = dados.itens.map((item) => ({ ...item, produto_id: gerarId() }))
  const valorTotal = itens.reduce((total, item) => total + item.quantidade * item.valor_unitario, 0)

  const nova: TransacaoCompra = {
    id: gerarId(),
    cliente_id: dados.cliente_id,
    loja_id: dados.loja_id,
    canal_id: dados.canal_id,
    voucher_id: dados.voucher_codigo ? gerarId() : null,
    valor_total: valorTotal,
    data_transacao: new Date().toISOString(),
    itens,
  }

  transacoes = [...transacoes, nova]
  return nova
}
