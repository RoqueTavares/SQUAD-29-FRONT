import { z } from 'zod'

export interface Bandeira {
  id: string
  nome: string
  criado_em: string
  atualizado_em: string | null
}

export const bandeiraFormSchema = z.object({
  nome: z.string().min(1, 'Informe o nome da bandeira').max(200, 'Máximo de 200 caracteres'),
})

export type BandeiraFormValues = z.infer<typeof bandeiraFormSchema>

export type CriarBandeiraDto = BandeiraFormValues

export type AtualizarBandeiraDto = Partial<BandeiraFormValues>
