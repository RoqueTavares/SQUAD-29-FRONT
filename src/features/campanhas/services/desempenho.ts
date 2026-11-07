import { z } from 'zod'
import type { DesempenhoCampanha } from '../types'

const desempenhoCampanhaSchema = z
  .object({
    vouchers_gerados: z.number().int().nonnegative(),
    vouchers_utilizados: z.number().int().nonnegative(),
    vouchers_expirados: z.number().int().nonnegative(),
    clientes_contemplados: z.number().int().nonnegative(),
  })
  .refine((dados) => dados.vouchers_utilizados <= dados.vouchers_gerados, {
    message: 'A quantidade de vouchers utilizados não pode exceder os vouchers gerados.',
    path: ['vouchers_utilizados'],
  })

export function validarDesempenhoCampanha(dados: unknown): DesempenhoCampanha {
  return desempenhoCampanhaSchema.parse(dados)
}

export function endpointDesempenhoCampanha(id: string): string {
  return `/campanhas/${encodeURIComponent(id)}/desempenho`
}

export function calcularTaxaUtilizacao(dados: DesempenhoCampanha): number {
  if (dados.vouchers_gerados === 0) return 0
  return (dados.vouchers_utilizados / dados.vouchers_gerados) * 100
}
