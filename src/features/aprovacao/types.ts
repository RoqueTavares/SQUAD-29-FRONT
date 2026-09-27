export interface SolicitacaoPublicacao {
  id: string
  campanha_id: string
  usuario_solicitante_id: string
  usuario_analista_id: string | null
  // PENDENTE: valores possíveis de status ainda em definição pelo time
  status: string
  data_solicitacao: string
  data_decisao: string | null
  observacao: string | null
}
