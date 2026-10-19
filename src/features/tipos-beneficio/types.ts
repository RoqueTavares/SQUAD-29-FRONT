import { z } from 'zod'

// Categorias citadas em docs/CONTEXTO_SISTEMA.md do SQUAD-29-BACK: "catálogo de tipos de
// benefício (desconto percentual, cashback, brinde etc.)".
export const CATEGORIAS_BENEFICIO = [
  { value: 'desconto', label: 'Desconto' },
  { value: 'cashback', label: 'Cashback' },
  { value: 'brinde', label: 'Brinde' },
] as const

// Dono canônico do tipo `TipoBeneficio` — `features/campanhas/types.ts` importa daqui em
// vez de duplicar, já que o cadastro completo (F06) pertence a esta feature.
export interface TipoBeneficio {
  id: string
  nome: string
  descricao: string
  categoria: string
  ativo: boolean
  criado_em: string
}

export const tipoBeneficioFormSchema = z.object({
  nome: z.string().min(1, 'Informe o nome do tipo de benefício'),
  descricao: z.string().min(1, 'Informe uma descrição'),
  categoria: z
    .string()
    .refine((valor) => CATEGORIAS_BENEFICIO.some((c) => c.value === valor), {
      message: 'Selecione uma categoria',
    }),
})

export type TipoBeneficioFormValues = z.infer<typeof tipoBeneficioFormSchema>

export type CriarTipoBeneficioDto = TipoBeneficioFormValues

export type AtualizarTipoBeneficioDto = Partial<TipoBeneficioFormValues> & { ativo?: boolean }
