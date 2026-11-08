import { api } from '@/lib/api'
import type { Usuario } from '@/types'
import type { LoginFormValues, LoginResponse } from '../types'

interface UsuarioAutenticadoApi {
  id: string
  nome: string
  email: string
  perfil: string
}

function mapPapel(perfil: string): Usuario['papel'] {
  if (perfil.toLowerCase() === 'gestor') return 'gestor'
  if (perfil.toLowerCase() === 'administrador') return 'admin'
  return 'admin'
}

function mapUsuario(raw: UsuarioAutenticadoApi): Usuario {
  return {
    id: raw.id,
    nome: raw.nome,
    email: raw.email,
    perfil: raw.perfil,
    papel: mapPapel(raw.perfil),
  }
}

export async function login(dados: LoginFormValues): Promise<LoginResponse> {
  const res = await api.post<{ usuario: UsuarioAutenticadoApi; accessTokenExpiraEm: string }>(
    '/api/v1/auth/login',
    { email: dados.email, senha: dados.senha }
  )
  return {
    usuario: mapUsuario(res.data.usuario),
    accessTokenExpiraEm: res.data.accessTokenExpiraEm,
  }
}

export async function logout(): Promise<void> {
  await api.post('/api/v1/auth/logout')
}

export async function obterUsuarioAtual(): Promise<Usuario | null> {
  try {
    const res = await api.get<UsuarioAutenticadoApi>('/api/v1/auth/me')
    return mapUsuario(res.data)
  } catch {
    return null
  }
}
