import { z } from 'zod'
import type { Usuario } from '@/types'

export const loginSchema = z.object({
  email: z.string().min(1, 'Informe o e-mail').email('E-mail inválido'),
  senha: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export interface LoginResponse {
  usuario: Usuario
  accessTokenExpiraEm: string
}
