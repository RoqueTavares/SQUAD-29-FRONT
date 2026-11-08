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

export const tipoBeneficioFormSchema = z.object({
  codigo: z.string().min(1, 'Informe o código do tipo de benefício'),
  nome: z.string().min(1, 'Informe o nome do tipo de benefício'),
  descricao: z.string().optional(),
  unidadeValor: z.string().optional(),
  ativo: z.boolean().default(true),
})

export type TipoBeneficioFormValues = z.infer<typeof tipoBeneficioFormSchema>

export type CriarTipoBeneficioDto = TipoBeneficioFormValues

export type AtualizarTipoBeneficioDto = Partial<Pick<TipoBeneficioFormValues, 'nome' | 'descricao' | 'unidadeValor' | 'ativo'>>
