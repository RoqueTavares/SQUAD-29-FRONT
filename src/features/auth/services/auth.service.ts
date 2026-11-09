import { api } from '@/lib/api'
import type { Usuario } from '@/types'
import type { LoginFormValues, LoginResponse } from '../types'

interface UsuarioAutenticadoApi {
  id: string
  nome: string
  email: string
  perfil: string
  permissoes?: string[]
  perfilAcessoNome?: string | null
  clienteId?: string | null
}

function mapPapel(perfil: string): Usuario['papel'] {
  if (perfil.toLowerCase() === 'gestor') return 'gestor'
  if (perfil.toLowerCase() === 'administrador') return 'admin'
  // Perfis personalizados entram na área interna; o que podem fazer vem de `permissoes`.
  if (perfil.toLowerCase() === 'personalizado') return 'gestor'
  if (perfil.toLowerCase() === 'cliente') return 'cliente'
  return 'gestor'
}

function mapUsuario(raw: UsuarioAutenticadoApi): Usuario {
  return {
    id: raw.id,
    nome: raw.nome,
    email: raw.email,
    perfil: raw.perfilAcessoNome ?? raw.perfil,
    papel: mapPapel(raw.perfil),
    permissoes: raw.permissoes,
    perfilAcesso: raw.perfilAcessoNome ?? undefined,
    clienteId: raw.clienteId ?? undefined,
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
