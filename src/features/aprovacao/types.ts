// A API serializa em camelCase.
export interface Solicitante {
  id: string
  nome: string
  email: string
}

export interface SolicitacaoListaItem {
  id: string
  campanhaId: string
  status: string
  nome: string
  descricao: string | null
  dataSolicitacao: string
  administrador: Solicitante
}

export interface RegraSolicitacao {
  id: string
  tipo: string
  descricao: string | null
  valor: number | null
  quantidade: number | null
}

export interface SolicitacaoDetalhe {
  id: string
  status: string
  nome: string
  descricao: string | null
  periodo: { dataInicio: string; dataFim: string }
  beneficio: { id: string; nome: string }
  regras: RegraSolicitacao[]
  restricoes: {
    valorMinimo: number | null
    limiteUsoCliente: number | null
    dataInicioValidade: string | null
    dataFimValidade: string | null
  } | null
  limites: { valorMinimo: number | null; limiteUsoCliente: number | null } | null
  administrador: Solicitante
}

export const STATUS_AGUARDANDO = 'Aguardando análise'
