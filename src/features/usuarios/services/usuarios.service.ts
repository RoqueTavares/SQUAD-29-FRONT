import { api } from '@/lib/api'
import type {
  AtualizarUsuarioDto,
  CriarUsuarioDto,
  PerfilAcesso,
  PermissaoCatalogo,
  SalvarPerfilAcessoDto,
  UsuarioAdmin,
} from '../types'

interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export async function listarUsuarios(): Promise<UsuarioAdmin[]> {
  const res = await api.get<PagedResult<UsuarioAdmin>>('/api/v1/usuarios', { params: { pageSize: 100 } })
  return res.data.items
}

export { buscarClientePorCpf } from '@/features/vendas/services/transacoes.service'

export async function criarUsuario(dados: CriarUsuarioDto): Promise<UsuarioAdmin> {
  const res = await api.post<UsuarioAdmin>('/api/v1/usuarios', dados)
  return res.data
}

export async function atualizarUsuario(id: string, dados: AtualizarUsuarioDto): Promise<UsuarioAdmin> {
  const res = await api.put<UsuarioAdmin>(`/api/v1/usuarios/${id}`, dados)
  return res.data
}

export async function redefinirSenha(id: string, novaSenha: string): Promise<void> {
  await api.post(`/api/v1/usuarios/${id}/redefinir-senha`, { novaSenha })
}

export async function excluirUsuario(id: string): Promise<void> {
  await api.delete(`/api/v1/usuarios/${id}`)
}

export async function listarPerfisAcesso(): Promise<PerfilAcesso[]> {
  const res = await api.get<PerfilAcesso[]>('/api/v1/perfis-acesso')
  return res.data
}

export async function criarPerfilAcesso(dados: SalvarPerfilAcessoDto): Promise<PerfilAcesso> {
  const res = await api.post<PerfilAcesso>('/api/v1/perfis-acesso', dados)
  return res.data
}

export async function atualizarPerfilAcesso(id: string, dados: SalvarPerfilAcessoDto): Promise<PerfilAcesso> {
  const res = await api.put<PerfilAcesso>(`/api/v1/perfis-acesso/${id}`, dados)
  return res.data
}

export async function excluirPerfilAcesso(id: string): Promise<void> {
  await api.delete(`/api/v1/perfis-acesso/${id}`)
}

export async function listarPermissoes(): Promise<PermissaoCatalogo[]> {
  const res = await api.get<PermissaoCatalogo[]>('/api/v1/permissoes')
  return res.data
}
