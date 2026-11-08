import { api } from '@/lib/api'
import type { AtualizarCanalDto, Canal, CriarCanalDto } from '../types'

interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export async function listarCanais(): Promise<Canal[]> {
  const res = await api.get<PagedResult<Canal>>('/api/v1/canais', {
    params: { pageSize: 200 },
  })
  return res.data.items
}

export async function criarCanal(dados: CriarCanalDto): Promise<Canal> {
  const res = await api.post<Canal>('/api/v1/canais', dados)
  return res.data
}

export async function atualizarCanal(id: string, dados: AtualizarCanalDto): Promise<Canal> {
  const res = await api.put<Canal>(`/api/v1/canais/${id}`, dados)
  return res.data
}

export async function removerCanal(id: string): Promise<void> {
  await api.delete(`/api/v1/canais/${id}`)
}
