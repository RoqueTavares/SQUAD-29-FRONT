import { api } from '@/lib/api'
import type { PapelUsuario, Usuario } from '@/types'
import type { LoginFormValues, LoginResponse } from '../types'

// Resposta do endpoint real de autenticação do backend:
// POST /auth/login -> { token, perfil, expiresAt }
interface LoginApiResponse {
  token: string
  perfil: string
  expiresAt: string
}

interface TokenPayload {
  sub?: string
  email?: string
  [chave: string]: unknown
}

// Decodifica o payload (claims) de um JWT sem validar assinatura — usado apenas
// para preencher id/email do usuário na interface.
function decodificarToken(token: string): TokenPayload {
  try {
    const payload = token.split('.')[1]
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    )
    return JSON.parse(json) as TokenPayload
  } catch {
    return {}
  }
}

function mapearPapel(perfil: string): PapelUsuario {
  const normalizado = perfil.toUpperCase()
  if (normalizado.includes('ADMIN')) return 'admin'
  if (normalizado.includes('GESTOR')) return 'gestor'
  return 'cliente'
}

function rotuloPerfil(perfil: string): string {
  const normalizado = perfil.toUpperCase()
  if (normalizado.includes('ADMIN')) return 'Administrador'
  if (normalizado.includes('GESTOR')) return 'Gestor'
  return perfil
}

export async function login(dados: LoginFormValues): Promise<LoginResponse> {
  const { data } = await api.post<LoginApiResponse>('/auth/login', {
    email: dados.email,
    senha: dados.senha,
  })

  const payload = decodificarToken(data.token)
  const email = payload.email ?? dados.email.trim().toLowerCase()

  const usuario: Usuario = {
    id: payload.sub ?? '',
    nome: email.split('@')[0],
    email,
    perfil: rotuloPerfil(data.perfil),
    papel: mapearPapel(data.perfil),
    grupo_id: '',
  }

  return { token: data.token, usuario }
}
