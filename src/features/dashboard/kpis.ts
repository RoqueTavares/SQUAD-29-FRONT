import type { DesempenhoResumo } from '@/features/campanhas/types'
import { formatarPercentual } from '@/features/campanhas/format'
import { formatCurrency } from '@/lib/utils'

/*
 * KPIs de desempenho de vouchers.
 *
 * Escolhidos a partir de práticas de mercado para programas de cupons e fidelidade
 * (taxa de resgate sobre emitidos, vencimento/breakage, passivo em aberto, ticket do
 * resgate, concentração e comparação com o próprio histórico). Taxas de referência
 * publicadas pelo mercado divergem bastante entre fontes e segmentos, então este módulo
 * não classifica os valores como "bons" ou "ruins": compara cada período com o anterior.
 */

export type TipoKpi = 'taxa' | 'moeda' | 'contagem' | 'decimal'

export interface Kpi {
  id: string
  titulo: string
  detalhe: string
  tipo: TipoKpi
  /** Valor bruto (fração para taxas, moeda para valores); null quando não há base de cálculo. */
  bruto: number | null
  /** Sentido favorável da variação; null quando não há um "melhor" universal. */
  melhorSe: 'maior' | 'menor' | null
}

const dividir = (numerador: number, denominador: number): number | null =>
  denominador > 0 ? numerador / denominador : null

export function calcularKpis(r: DesempenhoResumo): Kpi[] {
  const { porStatus: s, gerados } = r
  const campanhaLider = r.porCampanha.reduce<DesempenhoResumo['porCampanha'][number] | null>(
    (maior, c) => (!maior || c.descontoTotal > maior.descontoTotal ? c : maior),
    null
  )
  const comVouchers = r.porCampanha.filter((c) => c.gerados > 0)

  return [
    {
      id: 'taxaUtilizacao',
      titulo: 'Taxa de utilização',
      detalhe: 'Utilizados sobre gerados',
      tipo: 'taxa',
      bruto: r.taxaUtilizacao,
      melhorSe: 'maior',
    },
    {
      id: 'descontoTotal',
      titulo: 'Desconto concedido',
      detalhe: 'Total de descontos nos resgates',
      tipo: 'moeda',
      bruto: r.descontoTotal,
      melhorSe: null,
    },
    {
      id: 'taxaExpiracao',
      titulo: 'Taxa de expiração',
      detalhe: 'Vencidos sem resgate sobre gerados',
      tipo: 'taxa',
      bruto: dividir(s.expirado, gerados),
      melhorSe: 'menor',
    },
    {
      id: 'emAberto',
      titulo: 'Vouchers em aberto',
      detalhe: 'Ainda resgatáveis (exposição)',
      tipo: 'contagem',
      bruto: s.disponivel,
      melhorSe: null,
    },
    {
      id: 'descontoMedio',
      titulo: 'Desconto médio por resgate',
      detalhe: 'Desconto total sobre utilizados',
      tipo: 'moeda',
      bruto: dividir(r.descontoTotal, s.utilizado),
      melhorSe: null,
    },
    {
      id: 'vouchersPorCliente',
      titulo: 'Vouchers por cliente',
      detalhe: 'Gerados sobre clientes contemplados',
      tipo: 'decimal',
      bruto: dividir(gerados, r.clientesContemplados),
      melhorSe: null,
    },
    {
      id: 'concentracao',
      titulo: 'Concentração na campanha líder',
      detalhe: campanhaLider ? `Participação de "${campanhaLider.nome}" no desconto` : 'Sem campanha líder',
      tipo: 'taxa',
      bruto: campanhaLider ? dividir(campanhaLider.descontoTotal, r.descontoTotal) : null,
      melhorSe: 'menor',
    },
    {
      id: 'semResgate',
      titulo: 'Campanhas sem resgate',
      detalhe: 'Com vouchers gerados e nenhum utilizado',
      tipo: 'contagem',
      bruto: comVouchers.filter((c) => c.utilizados === 0).length,
      melhorSe: 'menor',
    },
  ]
}

export function formatarKpi(kpi: Kpi): string {
  if (kpi.bruto == null) return '—'
  switch (kpi.tipo) {
    case 'taxa':
      return formatarPercentual(kpi.bruto)
    case 'moeda':
      return formatCurrency(kpi.bruto)
    case 'decimal':
      return kpi.bruto.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
    default:
      return kpi.bruto.toLocaleString('pt-BR')
  }
}

export interface Variacao {
  sentido: 'alta' | 'baixa' | 'estavel'
  texto: string
  /** true = melhorou, false = piorou, null = sem julgamento ou sem base. */
  favoravel: boolean | null
}

const comSinal = (n: number, casas: number) =>
  `${n > 0 ? '+' : ''}${n.toLocaleString('pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: casas })}`

/** Variação em pontos percentuais para taxas e em % para os demais. */
export function variacao(atual: Kpi, anterior: Kpi | undefined): Variacao | null {
  if (!anterior || atual.bruto == null || anterior.bruto == null) return null
  const delta = atual.bruto - anterior.bruto
  const sentido: Variacao['sentido'] = Math.abs(delta) < 1e-9 ? 'estavel' : delta > 0 ? 'alta' : 'baixa'
  const favoravel =
    atual.melhorSe == null || sentido === 'estavel' ? null : (atual.melhorSe === 'maior') === (delta > 0)

  if (atual.tipo === 'taxa') {
    return { sentido, texto: `${comSinal(delta * 100, 1)} p.p.`, favoravel }
  }
  if (anterior.bruto === 0) {
    return { sentido, texto: 'sem base no período anterior', favoravel: null }
  }
  return { sentido, texto: `${comSinal((delta / anterior.bruto) * 100, 1)}%`, favoravel }
}

const isoData = (d: Date) => d.toISOString().slice(0, 10)
const DIA_MS = 86_400_000

/** Período de mesma duração imediatamente anterior a [de, ate] (datas AAAA-MM-DD, inclusivas). */
export function periodoAnterior(de: string, ate: string): { de: string; ate: string } {
  const inicio = Date.parse(`${de}T00:00:00Z`)
  const fim = Date.parse(`${ate}T00:00:00Z`)
  const dias = Math.round((fim - inicio) / DIA_MS) + 1
  const fimAnterior = new Date(inicio - DIA_MS)
  const inicioAnterior = new Date(fimAnterior.getTime() - (dias - 1) * DIA_MS)
  return { de: isoData(inicioAnterior), ate: isoData(fimAnterior) }
}
