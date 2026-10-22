import { z } from 'zod'

// Status provisório: o backend (CanaisController/CriarCanalRequest, SQUAD-29-BACK) modela
// `status` como texto livre ("TODO: valores em definição pelo time"), não como um enum
// fechado. Usamos estes dois valores só como ponto de partida até o time decidir a lista
// final — não assumir que são os únicos possíveis.
export const STATUS_CANAL_SUGERIDOS = ['Ativo', 'Inativo'] as const

export interface Canal {
  id: string
  nome: string
  status: string
  criado_em: string
}

export const canalFormSchema = z.object({
  nome: z.string().min(1, 'Informe o nome do canal'),
  status: z.string().min(1, 'Selecione um status'),
})

export type CanalFormValues = z.infer<typeof canalFormSchema>

export type CriarCanalDto = CanalFormValues

export type AtualizarCanalDto = Partial<CanalFormValues>
