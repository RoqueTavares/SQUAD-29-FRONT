import { z } from 'zod'

export interface Canal {
  id: string
  nome: string
  descricao: string
  ativo: boolean
  criado_em: string
}

export const canalFormSchema = z.object({
  nome: z.string().min(1, 'Informe o nome do canal'),
  descricao: z.string().min(1, 'Informe uma descrição'),
})

export type CanalFormValues = z.infer<typeof canalFormSchema>

export type CriarCanalDto = CanalFormValues

export type AtualizarCanalDto = Partial<CanalFormValues> & { ativo?: boolean }
