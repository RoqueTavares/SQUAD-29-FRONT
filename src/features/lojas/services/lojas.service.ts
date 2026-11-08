import { api } from '@/lib/api'
import type { AtualizarLojaDto, CriarLojaDto, Loja } from '../types'

interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export async function listarLojas(): Promise<Loja[]> {
  const res = await api.get<PagedResult<Loja>>('/api/v1/lojas', {
    params: { pageSize: 200 },
  })
  return res.data.items
}

export async function criarLoja(dados: CriarLojaDto): Promise<Loja> {
  const res = await api.post<Loja>('/api/v1/lojas', dados)
  return res.data
}

export async function atualizarLoja(id: string, dados: AtualizarLojaDto): Promise<Loja> {
  const res = await api.put<Loja>(`/api/v1/lojas/${id}`, dados)
  return res.data
}

export async function removerLoja(id: string): Promise<void> {
  await api.delete(`/api/v1/lojas/${id}`)
}
