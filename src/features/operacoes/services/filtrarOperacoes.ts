import type { FiltrosOperacoes, OperacaoHistorico } from '../types'

export function filtrarEOrdenarOperacoes(
  operacoes: OperacaoHistorico[],
  filtros: FiltrosOperacoes
): OperacaoHistorico[] {
  return operacoes
    .filter((operacao) => {
      const data = operacao.data_operacao.slice(0, 10)
      return (
        (!filtros.entidade || operacao.entidade === filtros.entidade) &&
        (!filtros.tipo || operacao.operacao === filtros.tipo) &&
        (!filtros.dataInicio || data >= filtros.dataInicio) &&
        (!filtros.dataFim || data <= filtros.dataFim)
      )
    })
    .sort((a, b) => Date.parse(b.data_operacao) - Date.parse(a.data_operacao))
}
