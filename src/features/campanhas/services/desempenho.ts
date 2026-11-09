import { z } from 'zod'
import type { DesempenhoCampanha } from '../types'

const desempenhoCampanhaSchema = z
  .object({
    gerados: z.number().int().nonnegative(),
    utilizados: z.number().int().nonnegative(),
    expirados: z.number().int().nonnegative(),
    clientesContemplados: z.number().int().nonnegative(),
    taxaUtilizacao: z.number().nonnegative().optional(),
  })
  .refine((dados) => dados.utilizados <= dados.gerados, {
    message: 'A quantidade de vouchers utilizados não pode exceder os vouchers gerados.',
    path: ['utilizados'],
  })

export function validarDesempenhoCampanha(dados: unknown): DesempenhoCampanha {
  const { taxaUtilizacao, ...base } = desempenhoCampanhaSchema.parse(dados)
  return { ...base, taxaUtilizacao: taxaUtilizacao ?? calcularTaxaUtilizacao(base) }
}

export function endpointDesempenhoCampanha(id: string): string {
  return `/api/v1/campanhas/${encodeURIComponent(id)}/desempenho`
}

export function calcularTaxaUtilizacao(dados: Omit<DesempenhoCampanha, 'taxaUtilizacao'>): number {
  if (dados.gerados === 0) return 0
  return (dados.utilizados / dados.gerados) * 100
}
