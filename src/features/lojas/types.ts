import { z } from 'zod'

// F22: o seletor de grupo de lojas (bandeira) agora usa o cadastro real de `src/features/bandeiras`
// (via `useBandeiras()`) — o placeholder `GRUPOS_LOJAS_MOCK` que existia aqui foi removido.

// Status provisório: o backend (LojasController/CriarLojaRequest, SQUAD-29-BACK) modela
// `status` como texto livre ("TODO: valores em definição pelo time"), não como um enum
// fechado. Usamos estes dois valores só como ponto de partida até o time decidir a lista
// final — não assumir que são os únicos possíveis.
export const STATUS_LOJA_SUGERIDOS = ['Ativo', 'Inativo'] as const

export interface Loja {
  id: string
  nome: string
  grupo_lojas_id: string
  cnpj: string | null
  status: string
}

export const lojaFormSchema = z.object({
  nome: z.string().min(1, 'Informe o nome da loja'),
  grupo_lojas_id: z.string().min(1, 'Selecione uma bandeira'),
  cnpj: z.string().optional(),
  status: z.string().min(1, 'Selecione um status'),
})

export type LojaFormValues = z.infer<typeof lojaFormSchema>

export type CriarLojaDto = LojaFormValues

export type AtualizarLojaDto = Partial<LojaFormValues>
