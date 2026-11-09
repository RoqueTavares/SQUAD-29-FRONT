import { formatCurrency } from '@/lib/utils'
import type { TipoBeneficio } from '@/features/tipos-beneficio/types'

export function formatarValorBeneficio(
  tipo: Pick<TipoBeneficio, 'unidadeValor'> | undefined,
  valor: number | null | undefined
): string {
  if (valor == null) return '—'
  switch (tipo?.unidadeValor) {
    case 'PERCENTUAL':
      return `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`
    case 'MONETARIO':
      return formatCurrency(valor)
    case 'PONTOS':
      return `${valor.toLocaleString('pt-BR')} pts`
    default:
      return valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
  }
}

/** Ex.: "Desconto percentual — 10%". */
export function descreverBeneficio(
  tipo: Pick<TipoBeneficio, 'nome' | 'unidadeValor'> | undefined,
  valor: number | null | undefined
): string {
  const nome = tipo?.nome ?? 'Benefício'
  return valor == null ? nome : `${nome} — ${formatarValorBeneficio(tipo, valor)}`
}

/** A API devolve taxas como fração (0–1): 0,25 → "25%". */
export function formatarPercentual(taxa: number): string {
  return `${(taxa * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
}
