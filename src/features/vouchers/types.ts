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
