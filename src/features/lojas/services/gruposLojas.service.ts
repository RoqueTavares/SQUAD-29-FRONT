import { api } from '@/lib/api'

export interface GrupoLojas {
  id: string
  nome: string
  createdAt: string
}

interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export async function listarGruposLojas(): Promise<GrupoLojas[]> {
  const res = await api.get<PagedResult<GrupoLojas>>('/api/v1/grupos-lojas', {
    params: { pageSize: 200 },
  })
  return res.data.items
}
