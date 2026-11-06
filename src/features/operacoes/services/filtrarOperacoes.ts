import type { FiltrosOperacoes, OperacaoHistorico } from '../types'

// Dia (AAAA-MM-DD) no fuso do navegador — o mesmo que a tabela exibe. Cortar o texto ISO pegaria
// o dia em UTC: 22:30 de 30/10 em Brasília é 01:30Z de 31/10 e sumiria do filtro "até 30/10".
function diaLocal(valor: string) {
  const data = new Date(valor)
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${data.getFullYear()}-${mes}-${dia}`
}

export function filtrarEOrdenarOperacoes(
  operacoes: OperacaoHistorico[],
  filtros: FiltrosOperacoes
): OperacaoHistorico[] {
  return operacoes
    .filter((operacao) => {
      const data = diaLocal(operacao.data_operacao)
      return (
        (!filtros.entidade || operacao.entidade === filtros.entidade) &&
        (!filtros.tipo || operacao.operacao === filtros.tipo) &&
        (!filtros.dataInicio || data >= filtros.dataInicio) &&
        (!filtros.dataFim || data <= filtros.dataFim)
      )
    })
    .sort((a, b) => Date.parse(b.data_operacao) - Date.parse(a.data_operacao))
}
