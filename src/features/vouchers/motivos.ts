import type { MotivoVoucher } from './types'

// Texto mostrado no checkout para cada motivo de recusa de POST /vouchers/validar. A API manda uma
// mensagem técnica junto do código; aqui fica a versão em linguagem clara para o operador de caixa.
// Há códigos com dois nomes (o do backend e o do mock de vouchers.service.ts) até a integração.
const MENSAGEM_POR_CODIGO: Record<string, string> = {
  VOUCHER_NAO_ENCONTRADO:
    'Não existe voucher com esse código. Confira se foi digitado corretamente.',
  VOUCHER_EXPIRADO: 'Este voucher expirou e não pode mais ser usado.',
  VOUCHER_JA_UTILIZADO: 'Este voucher já foi usado em outra compra.',
  VOUCHER_CANCELADO: 'Este voucher foi cancelado e não pode ser usado.',
  VOUCHER_DE_OUTRO_CLIENTE: 'Este voucher pertence a outro cliente.',
  VOUCHER_CLIENTE_DIVERGENTE: 'Este voucher pertence a outro cliente.',
  VALOR_MINIMO_NAO_ATENDIDO:
    'O valor da compra não atinge o mínimo exigido pela campanha do voucher.',
  VALOR_ABAIXO_MINIMO: 'O valor da compra não atinge o mínimo exigido pela campanha do voucher.',
  CANAL_NAO_PERMITIDO: 'Este voucher não vale para o canal de venda selecionado.',
  LIMITE_USO_EXCEDIDO: 'O cliente já usou esta campanha o número máximo de vezes.',
  LIMITE_CLIENTE_EXCEDIDO: 'O cliente já usou esta campanha o número máximo de vezes.',
  FORA_DO_PERIODO_DE_VALIDADE: 'A campanha deste voucher não está valendo nesta data.',
}

/** Código desconhecido cai na mensagem enviada pela API, para nunca esconder o motivo. */
export function mensagemDoMotivo(motivo: MotivoVoucher): string {
  return MENSAGEM_POR_CODIGO[motivo.codigo] ?? motivo.mensagem
}
