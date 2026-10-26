import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().min(1, 'Informe o e-mail').email('E-mail inválido'),
  senha: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

// Resposta da API (`/auth/login`, `/auth/me`). Os tokens vêm em cookies HttpOnly, não no corpo.
export interface UsuarioAutenticadoResponse {
  id: string
  nome: string
  email: string
  perfil: 'Administrador' | 'Gestor'
}

export interface LoginResponse {
  usuario: UsuarioAutenticadoResponse
  accessTokenExpiraEm: string
}
