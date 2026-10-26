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
  /**
   * Preenchido depois que o Gestor decide (`null` enquanto "Aguardando análise"). Já vem na
   * listagem para a tela do Administrador (F13) mostrar o resultado sem precisar de outra
   * requisição por solicitação.
   */
  analise: {
    gestor_nome: string
    data_decisao: string
    justificativa: string | null
  } | null
}

/**
 * Tudo que o Gestor precisa para analisar a solicitação (US002). Campos `null` ou listas vazias
 * significam "não configurado" e geram aviso na tela de detalhe.
 */
export interface SolicitacaoDetalhe extends SolicitacaoListaItem {
  descricao: string | null
  beneficio: {
    tipo: 'Percentual' | 'Valor fixo' | 'Frete grátis' | null
    /** Texto já formatado, ex.: "20% de desconto". Não se aplica a frete grátis. */
    valor: string | null
  }
  /** Quantidade máxima de vouchers da campanha. */
  limite_vouchers: number | null
  mecanica: {
    tipo: string | null
    combinacao: 'todas' | 'qualquer'
    condicoes: string[]
    segmento_cliente: string | null
  }
  restricoes: {
    /** null = sem valor mínimo. */
    compra_minima: number | null
    /** null = sem limite. */
    limite_por_cliente: number | null
    canais: string[]
    uso_inicio: string | null
    uso_fim: string | null
  }
}
