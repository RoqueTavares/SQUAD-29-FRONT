import { api } from '@/lib/api'
import type { PapelUsuario, Usuario } from '@/types'
import type { LoginFormValues, LoginResponse, UsuarioAutenticadoResponse } from '../types'

// Perfil devolvido pela API → papel de acesso usado nas rotas. Perfil desconhecido recebe o
// papel de menor privilégio.
const PAPEL_POR_PERFIL: Record<UsuarioAutenticadoResponse['perfil'], PapelUsuario> = {
  Administrador: 'admin',
  Gestor: 'gestor',
}

function paraUsuario(dados: UsuarioAutenticadoResponse): Usuario {
  return {
    id: dados.id,
    nome: dados.nome,
    email: dados.email,
    perfil: dados.perfil,
    papel: PAPEL_POR_PERFIL[dados.perfil] ?? 'cliente',
  }
}

export async function login(dados: LoginFormValues): Promise<Usuario> {
  const { data } = await api.post<LoginResponse>('/auth/login', dados)
  return paraUsuario(data.usuario)
}

/** Usuário da sessão atual, ou null quando não há sessão válida. */
export async function obterUsuarioAtual(): Promise<Usuario | null> {
  try {
    const { data } = await api.get<UsuarioAutenticadoResponse>('/auth/me')
    return paraUsuario(data)
  } catch {
    return null
  }
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout').catch(() => undefined)
}
