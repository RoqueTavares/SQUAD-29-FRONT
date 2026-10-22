import { z } from 'zod'

// Unidades citadas como exemplo no backend (TipoBeneficioController/CriarTipoBeneficioRequest,
// SQUAD-29-BACK) — campo livre (`UnidadeValor`, até 30 caracteres), não um enum fechado.
export const UNIDADES_VALOR_SUGERIDAS = ['Percentual', 'Valor fixo', 'Pontos'] as const

// Dono canônico do tipo `TipoBeneficio` — `features/campanhas/types.ts` importa daqui em
// vez de duplicar, já que o cadastro completo (F06) pertence a esta feature.
export interface TipoBeneficio {
  id: string
  codigo: string
  nome: string
  descricao: string | null
  unidade_valor: string | null
  ativo: boolean
  criado_em: string
}

export const tipoBeneficioFormSchema = z.object({
  codigo: z.string().min(1, 'Informe um código').max(50, 'Máximo de 50 caracteres'),
  nome: z.string().min(1, 'Informe o nome do tipo de benefício'),
  descricao: z.string().optional(),
  unidade_valor: z.string().optional(),
})

export type TipoBeneficioFormValues = z.infer<typeof tipoBeneficioFormSchema>

export type CriarTipoBeneficioDto = TipoBeneficioFormValues & { ativo?: boolean }

export type AtualizarTipoBeneficioDto = Partial<TipoBeneficioFormValues> & { ativo?: boolean }
