export interface Voucher {
  id: string
  campanha_id: string
  cliente_id: string
  cliente_nome?: string
  campanha_nome?: string
  codigo: string
  // PENDENTE: valores possíveis de status ainda em definição pelo time
  status: string
  data_geracao: string
  data_expiracao: string | null
}

export interface VoucherHistorico {
  id: string
  voucher_id: string
  // PENDENTE: valores possíveis de status ainda em definição pelo time
  status_anterior: string
  status_novo: string
  data_alteracao: string
  usuario_id: string
}

/**
 * Espelha os DTOs reais do `VouchersController` (branch `feat/b28-b32` do SQUAD-29-BACK —
 * ainda não mergeada em `developer`): `VoucherResumoResponse`, `VoucherDetalheResponse`,
 * `CampanhaOrigemResponse` e `RestricoesVoucherResponse`.
 */
export interface MotivoVoucher {
  codigo: string
  mensagem: string
}

// PENDENTE: valores possíveis de status ainda em definição pelo time (StatusVoucher,
// SQUAD-29-BACK) — os quatro abaixo são os citados no enum da branch `feat/b28-b32`.
export const STATUS_VOUCHER = ['Disponível', 'Utilizado', 'Expirado', 'Cancelado'] as const
export type StatusVoucher = (typeof STATUS_VOUCHER)[number]

export interface VoucherResumo {
  id: string
  codigo: string
  status: string
  campanha_id: string
  campanha_nome: string
  data_geracao: string
  data_validade: string | null
  data_utilizacao: string | null
}

export interface CampanhaOrigemVoucher {
  id: string
  nome: string
  descricao: string | null
  data_inicio: string
  data_fim: string
  tipo_beneficio: string
  unidade_valor: string | null
  valor_beneficio: number | null
}

export interface RestricoesVoucher {
  valor_minimo: number | null
  limite_uso_cliente: number | null
  data_inicio_validade: string | null
  data_fim_validade: string | null
  canal_ids: string[]
}

export interface VoucherDetalhe {
  id: string
  codigo: string
  status: string
  cliente_id: string
  data_geracao: string
  data_validade: string | null
  data_utilizacao: string | null
  campanha: CampanhaOrigemVoucher
  restricoes: RestricoesVoucher | null
}

/** Uma entrada do histórico de mudança de status do voucher (Q06: "Histórico registra a mudança"). */
export interface VoucherHistoricoEntrada {
  id: string
  voucher_codigo: string
  /** `null` na geração do voucher (primeira entrada da linha do tempo). */
  status_anterior: string | null
  status_novo: string
  data_alteracao: string
  /** Quem fez a mudança (Voucher_Historico.UsuarioId); `null` quando foi o sistema. */
  responsavel: string | null
  observacao: string | null
}

/** Linha da lista geral de vouchers (F24): o resumo do voucher mais o cliente dono dele. */
export interface VoucherListaItem extends VoucherResumo {
  cliente: { id: string; nome: string; cpf: string }
}

/** Espelha `ValidarVoucherRequest` de `POST /vouchers/validar` (B27): valida sem resgatar. */
export interface ValidarVoucherDto {
  codigo: string
  cliente_id: string
  loja_id: string
  canal_id: string
  valor_total: number
}

/** Espelha `ValidarVoucherResponse` (B27). Recusado traz os motivos; aprovado, o desconto. */
export interface ResultadoValidacaoVoucher {
  aprovado: boolean
  codigo: string
  valor_total: number
  desconto: number
  valor_final: number
  motivos: MotivoVoucher[]
  beneficio: { unidade_valor: string | null; valor_beneficio: number | null } | null
}

/** Voucher que o cliente ganhou por uma compra (resultado da venda, F20). */
export interface VoucherGerado {
  id: string
  codigo: string
  status: string
  campanha_nome: string
  /** Texto já formatado do benefício da campanha, ex.: "20% OFF". */
  beneficio: string
  data_validade: string | null
}

/** Cartão de "Meus Vouchers" (F21): o resumo do voucher, o benefício e as restrições de uso. */
export interface VoucherDoCliente extends VoucherResumo {
  beneficio: string
  restricoes: RestricoesVoucher | null
}
