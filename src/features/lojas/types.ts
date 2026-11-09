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
  nome: z.string().trim().min(1, 'Informe o nome da loja').max(200, 'Máximo de 200 caracteres'),
  grupoId: z.string().min(1, 'Selecione um grupo de lojas'),
  cnpj: z
    .string()
    .optional()
    .refine((v) => !v || v.replace(/\D/g, '').length === 14, 'O CNPJ deve ter 14 dígitos'),
  status: z.string().min(1, 'Informe o status da loja'),
})

export type LojaFormValues = z.infer<typeof lojaFormSchema>

export type CriarLojaDto = LojaFormValues

export type AtualizarLojaDto = Partial<Pick<LojaFormValues, 'nome' | 'cnpj' | 'status'>>
