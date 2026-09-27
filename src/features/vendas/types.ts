export interface TransacaoItem {
  produto_id: string
  descricao: string
  quantidade: number
  valor_unitario: number
}

export interface TransacaoCompra {
  id: string
  cliente_id: string
  loja_id: string
  canal_id: string
  voucher_id: string | null
  valor_total: number
  data_transacao: string
  itens: TransacaoItem[]
}

export interface RegistrarCompraDto {
  cliente_id: string
  loja_id: string
  canal_id: string
  voucher_codigo: string | null
  itens: TransacaoItem[]
}
