import { api } from '@/lib/api'
import type { AtualizarTipoBeneficioDto, CriarTipoBeneficioDto, TipoBeneficio } from '../types'

interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export async function listarTiposBeneficio(): Promise<TipoBeneficio[]> {
  const res = await api.get<PagedResult<TipoBeneficio>>('/api/v1/tipos-beneficio', {
    params: { pageSize: 200 },
  })
  return res.data.items
}

export async function criarTipoBeneficio(dados: CriarTipoBeneficioDto): Promise<TipoBeneficio> {
  const res = await api.post<TipoBeneficio>('/api/v1/tipos-beneficio', dados)
  return res.data
}

export async function atualizarTipoBeneficio(
  id: string,
  dados: AtualizarTipoBeneficioDto
): Promise<TipoBeneficio> {
  const res = await api.put<TipoBeneficio>(`/api/v1/tipos-beneficio/${id}`, dados)
  return res.data
}

export async function removerTipoBeneficio(id: string): Promise<void> {
  await api.delete(`/api/v1/tipos-beneficio/${id}`)
}
