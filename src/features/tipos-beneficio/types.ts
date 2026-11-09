import { z } from 'zod'

export interface TipoBeneficio {
  id: string
  codigo: string
  nome: string
  descricao?: string | null
  unidadeValor?: string | null
  ativo: boolean
  createdAt: string
}

// Valores aceitos pela API (TipoBeneficioService.UnidadesValidas).
export const UNIDADES_VALOR = [
  { value: 'PERCENTUAL', label: 'Percentual (%)' },
  { value: 'MONETARIO', label: 'Monetário (R$)' },
  { value: 'PONTOS', label: 'Pontos' },
  { value: 'UNIDADE', label: 'Unidade' },
] as const

export function rotuloUnidade(unidade: string | null | undefined): string {
  return UNIDADES_VALOR.find((u) => u.value === unidade)?.label ?? '—'
}

export const tipoBeneficioFormSchema = z.object({
  codigo: z
    .string()
    .trim()
    .min(1, 'Informe o código do tipo de benefício')
    .max(50, 'Máximo de 50 caracteres'),
  nome: z.string().trim().min(1, 'Informe o nome do tipo de benefício').max(200, 'Máximo de 200 caracteres'),
  descricao: z.string().optional(),
  unidadeValor: z.string().optional(),
  ativo: z.boolean(),
})

export type TipoBeneficioFormValues = z.infer<typeof tipoBeneficioFormSchema>

export type CriarTipoBeneficioDto = TipoBeneficioFormValues

export type AtualizarTipoBeneficioDto = Partial<
  Pick<TipoBeneficioFormValues, 'nome' | 'descricao' | 'unidadeValor' | 'ativo'>
>
