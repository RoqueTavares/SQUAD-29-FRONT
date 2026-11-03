import { avaliarEResgatarVoucher } from '@/features/vouchers/services/vouchers.service'
import type { RegistrarCompraDto, TransacaoCompra } from '../types'

// MOCK: backend ainda não expõe o `TransacoesController` real (branch `feat/b28-b32` do
// SQUAD-29-BACK, ainda não mergeada em `developer`). Quando existir, trocar o corpo desta
// função por `api.post<TransacaoCompra>('/transacoes', dados)`, mantendo a mesma assinatura.
// Contrato real: `POST /api/v1/transacoes` SEMPRE responde 201 (mesmo com voucher rejeitado —
// a rejeição vem dentro de `Voucher.Motivos`, não como erro HTTP). O resgate do voucher é
// resolvido por `avaliarEResgatarVoucher` (ver src/features/vouchers/services/vouchers.service.ts
// — é lá que ficam os códigos de teste simulando cada motivo de rejeição do Q06).
//
// Dois pontos do checklist Q05 (US003) NÃO são simuláveis aqui porque ainda não existe nenhuma
// branch de backend que os defina: idempotência por "venda_id" (não existe esse campo em
// `RegistrarTransacaoRequest`, em nenhuma branch) e autenticação por chave de API (a branch
// `feat/b25-api-key-vendas` é independente da `feat/b28-b32` — nenhuma delas chegou a mergear a
// outra, então o `TransacoesController` real hoje exige papel Administrador/Gestor via JWT, não
// chave de API). Ambos seguem como pendência de backend, não de frontend.
let transacoes: TransacaoCompra[] = []

function aguardar(ms = 500) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function gerarId() {
  return Math.random().toString(36).slice(2, 10)
}

export async function registrarCompra(dados: RegistrarCompraDto): Promise<TransacaoCompra> {
  await aguardar()

  const valorTotal = dados.itens.reduce((total, item) => total + item.quantidade * item.valor_unitario, 0)

  const codigoVoucher = dados.voucher_codigo?.trim() || null
  const resultadoVoucher = codigoVoucher
    ? avaliarEResgatarVoucher({
        codigo: codigoVoucher,
        clienteId: dados.cliente_id,
        canalId: dados.canal_id,
        valorTotal,
      })
    : null

  const desconto = resultadoVoucher?.desconto ?? 0

  const nova: TransacaoCompra = {
    id: gerarId(),
    cliente_id: dados.cliente_id,
    loja_id: dados.loja_id,
    canal_id: dados.canal_id,
    data_compra: new Date().toISOString(),
    status: 'Concluída',
    valor_total: valorTotal,
    desconto,
    valor_final: valorTotal - desconto,
    voucher: resultadoVoucher
      ? { codigo: resultadoVoucher.codigo, aceito: resultadoVoucher.aceito, motivos: resultadoVoucher.motivos }
      : null,
    itens: dados.itens,
  }

  // As três situações do Q05 ("com voucher válido, com voucher inválido e sem voucher") ficam
  // gravadas igual — a compra nunca é rejeitada por causa do voucher, só o campo `voucher` muda.
  transacoes = [...transacoes, nova]
  return nova
}
