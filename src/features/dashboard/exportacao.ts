import type { DesempenhoResumo } from '@/features/campanhas/types'
import { baixarCsv, gerarCsv } from '@/lib/csv'

const CABECALHO = [
  'Campanha',
  'Status',
  'Gerados',
  'Utilizados',
  'Expirados',
  'Cancelados',
  'Clientes contemplados',
  'Taxa de utilização (%)',
  'Desconto total (R$)',
]

/** CSV com uma linha por campanha do período e uma linha de total. */
export function montarCsvDesempenho(r: DesempenhoResumo): string {
  const linhas = r.porCampanha.map((c) => [
    c.nome,
    c.status,
    c.gerados,
    c.utilizados,
    c.expirados,
    c.cancelados,
    c.clientesContemplados,
    c.taxaUtilizacao * 100,
    c.descontoTotal,
  ])

  linhas.push([
    'Total',
    '',
    r.gerados,
    r.porStatus.utilizado,
    r.porStatus.expirado,
    r.porStatus.cancelado,
    r.clientesContemplados,
    r.taxaUtilizacao * 100,
    r.descontoTotal,
  ])

  return gerarCsv(CABECALHO, linhas)
}

export function nomeArquivoDesempenho(de: string | null | undefined, ate: string | null | undefined): string {
  const periodo = de || ate ? `${de ?? 'inicio'}_a_${ate ?? 'hoje'}` : 'todo-periodo'
  return `desempenho-vouchers_${periodo}.csv`
}

export function exportarDesempenhoCsv(r: DesempenhoResumo, de: string, ate: string): void {
  baixarCsv(nomeArquivoDesempenho(de || null, ate || null), montarCsvDesempenho(r))
}
