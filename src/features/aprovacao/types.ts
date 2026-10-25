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

// PENDENTE: o backend ainda não fechou os status de Solicitacao_Publicacao. "Aguardando análise"
// é o mesmo texto usado em StatusCampanha (SQUAD-29-BACK); os outros dois seguem o Figma.
export const STATUS_SOLICITACAO = ['Aguardando análise', 'Aprovada', 'Rejeitada'] as const
export type StatusSolicitacao = (typeof STATUS_SOLICITACAO)[number]

/** Linha da Fila de Aprovação: solicitação já com os dados da campanha e do solicitante. */
export interface SolicitacaoListaItem {
  id: string
  campanha_id: string
  campanha_nome: string
  administrador_nome: string
  /** Datas no formato AAAA-MM-DD. */
  periodo_inicio: string
  periodo_fim: string
  data_solicitacao: string
  status: StatusSolicitacao
}
