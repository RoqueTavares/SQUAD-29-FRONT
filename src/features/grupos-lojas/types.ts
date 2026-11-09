import { z } from 'zod'

export interface GrupoLojas {
  id: string
  nome: string
  createdAt: string
  updatedAt?: string | null
}

export const grupoLojasFormSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome do grupo').max(200, 'Máximo de 200 caracteres'),
})

export type GrupoLojasFormValues = z.infer<typeof grupoLojasFormSchema>
export type CriarGrupoLojasDto = GrupoLojasFormValues
export type AtualizarGrupoLojasDto = GrupoLojasFormValues
