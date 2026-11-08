import { z } from 'zod'

export interface Loja {
  id: string
  grupoId: string
  nome: string
  cnpj?: string | null
  status: string
  createdAt: string
}

export const lojaFormSchema = z.object({
  nome: z.string().min(1, 'Informe o nome da loja'),
  grupoId: z.string().min(1, 'Selecione um grupo de lojas'),
  cnpj: z.string().optional(),
  status: z.string().min(1, 'Informe o status da loja'),
})

export type LojaFormValues = z.infer<typeof lojaFormSchema>

export type CriarLojaDto = LojaFormValues

export type AtualizarLojaDto = Partial<Pick<LojaFormValues, 'nome' | 'cnpj' | 'status'>>
