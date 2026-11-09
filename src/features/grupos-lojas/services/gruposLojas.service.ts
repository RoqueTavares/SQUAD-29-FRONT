import { api } from '@/lib/api'
import type { AtualizarGrupoLojasDto, CriarGrupoLojasDto, GrupoLojas } from '../types'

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

export async function criarGrupoLojas(dados: CriarGrupoLojasDto): Promise<GrupoLojas> {
  const res = await api.post<GrupoLojas>('/api/v1/grupos-lojas', dados)
  return res.data
}

export async function atualizarGrupoLojas(id: string, dados: AtualizarGrupoLojasDto): Promise<GrupoLojas> {
  const res = await api.put<GrupoLojas>(`/api/v1/grupos-lojas/${id}`, dados)
  return res.data
}

export async function removerGrupoLojas(id: string): Promise<void> {
  await api.delete(`/api/v1/grupos-lojas/${id}`)
}
