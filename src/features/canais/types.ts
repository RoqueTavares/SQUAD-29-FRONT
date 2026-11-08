import { z } from 'zod'

export interface Canal {
  id: string
  nome: string
  status: string
  createdAt: string
}

export const canalFormSchema = z.object({
  nome: z.string().min(1, 'Informe o nome do canal'),
  status: z.string().min(1, 'Informe o status do canal'),
})

export type CanalFormValues = z.infer<typeof canalFormSchema>

export type CriarCanalDto = CanalFormValues

export type AtualizarCanalDto = Partial<CanalFormValues>
