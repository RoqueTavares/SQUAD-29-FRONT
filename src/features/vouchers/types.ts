// Espelha o enum StatusVoucher do SQUAD-29-BACK (B23, branch `feat/b23-migrations-voucher-historico`).
// A API serializa o nome do enum (JsonStringEnumConverter), por isso os valores vêm sem acento;
// o texto exibido na tela fica em ROTULO_STATUS_VOUCHER.
export const STATUS_VOUCHER = ['Disponivel', 'Utilizado', 'Expirado', 'Cancelado'] as const
export type StatusVoucher = (typeof STATUS_VOUCHER)[number]

export const ROTULO_STATUS_VOUCHER: Record<StatusVoucher, string> = {
  Disponivel: 'Disponível',
  Utilizado: 'Utilizado',
  Expirado: 'Expirado',
  Cancelado: 'Cancelado',
}

/** Linha da lista de vouchers (GET /vouchers). Datas em ISO 8601. */
export interface VoucherListaItem {
  id: string
  codigo: string
  status: StatusVoucher
  campanha: { id: string; nome: string }
  cliente: { id: string; nome: string; cpf: string }
  data_geracao: string
  data_fim_validade: string | null
  data_utilizacao: string | null
}

/** Uma troca de status do voucher (Voucher_Historico). `status_anterior` é null na geração. */
export interface VoucherHistorico {
  id: string
  status_anterior: StatusVoucher | null
  status_novo: StatusVoucher
  data_evento: string
  /** Origem da alteração (ex.: Sistema, Administrador, API), como no backend. */
  origem: string
  usuario_nome: string | null
  observacao: string | null
}

/** Detalhe do voucher (GET /vouchers/{id}). */
export interface VoucherDetalhe extends VoucherListaItem {
  /** Texto já formatado do benefício da campanha, ex.: "20% OFF". */
  beneficio: string
  historico: VoucherHistorico[]
}

/** Voucher que o cliente ganhou por uma compra (resultado da venda, F20). */
export interface VoucherGerado {
  id: string
  codigo: string
  status: StatusVoucher
  campanha_nome: string
  /** Texto já formatado do benefício da campanha, ex.: "20% OFF". */
  beneficio: string
  data_fim_validade: string | null
}

/** Restrições de uso herdadas da campanha do voucher (F21). */
export interface RestricoesVoucher {
  /** null = sem valor mínimo. */
  valor_minimo: number | null
  /** null = sem limite. */
  limite_por_cliente: number | null
  /** Vazio = vale em todos os canais. */
  canal_ids: string[]
  data_inicio_validade: string
  data_fim_validade: string | null
}

/** Cartão de "Meus Vouchers" (GET /clientes/{id}/vouchers). */
export interface VoucherDoCliente {
  id: string
  codigo: string
  status: StatusVoucher
  campanha_nome: string
  beneficio: string
  data_fim_validade: string | null
  restricoes: RestricoesVoucher
}

/** Corpo de POST /vouchers/validar, enviado pelo checkout ao clicar em "Aplicar". */
export interface ValidarVoucherDto {
  codigo: string
  cliente_id: string
  loja_id: string
  canal_id: string
  valor_compra: number
}

/** Mesmo formato dos motivos do ValidadorRestricoes do backend: `{ codigo, mensagem }`. */
export interface MotivoRecusa {
  codigo: string
  mensagem: string
}

export type ResultadoValidacaoVoucher =
  | {
      aprovado: true
      voucher_id: string
      codigo: string
      campanha_nome: string
      beneficio: string
      desconto: number
      valor_final: number
    }
  | { aprovado: false; motivos: MotivoRecusa[] }
