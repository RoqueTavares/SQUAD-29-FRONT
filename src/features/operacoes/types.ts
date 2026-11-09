export interface OperacaoHistorico {
  id: string
  data_operacao: string
  operacao: string
  entidade: string
  entidade_id: string | null
  responsavel: string | null
}

export interface FiltrosOperacoes {
  entidade: string
  tipo: string
  dataInicio: string
  dataFim: string
}
