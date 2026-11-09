import { isAxiosError } from 'axios'
import { api } from '@/lib/api'
import type {
  AtualizarCampanhaDto,
  Campanha,
  CampanhaRegra,
  CriarCampanhaDto,
  DesempenhoCampanha,
  DesempenhoResumo,
  PagedResult,
  Pendencia,
  Restricao,
  SalvarRegraDto,
  SalvarRestricaoDto,
} from '../types'

import { endpointDesempenhoCampanha, validarDesempenhoCampanha } from './desempenho'

const BASE = '/api/v1/campanhas'

export interface FiltroCampanhas {
  page?: number
  pageSize?: number
  status?: string
  situacao?: string
}

export async function listarCampanhas(filtro: FiltroCampanhas = {}): Promise<PagedResult<Campanha>> {
  const { page = 1, pageSize = 10, status, situacao } = filtro
  const res = await api.get<PagedResult<Campanha>>(BASE, {
    params: { page, pageSize, status: status || undefined, situacao: situacao || undefined },
  })
  return res.data
}

export async function obterCampanha(id: string): Promise<Campanha> {
  const res = await api.get<Campanha>(`${BASE}/${id}`)
  return res.data
}

export async function criarCampanha(dto: CriarCampanhaDto): Promise<Campanha> {
  const res = await api.post<Campanha>(BASE, dto)
  return res.data
}

export async function atualizarCampanha(id: string, dto: AtualizarCampanhaDto): Promise<Campanha> {
  const res = await api.put<Campanha>(`${BASE}/${id}`, dto)
  return res.data
}

export async function excluirCampanha(id: string): Promise<void> {
  await api.delete(`${BASE}/${id}`)
}

export async function listarPendencias(id: string): Promise<Pendencia[]> {
  const res = await api.get<Pendencia[]>(`${BASE}/${id}/pendencias`)
  return res.data
}

export async function listarRegras(campanhaId: string): Promise<CampanhaRegra[]> {
  const res = await api.get<CampanhaRegra[]>(`${BASE}/${campanhaId}/regras`)
  return res.data
}

export async function adicionarRegra(campanhaId: string, dto: SalvarRegraDto): Promise<CampanhaRegra> {
  const res = await api.post<CampanhaRegra>(`${BASE}/${campanhaId}/regras`, dto)
  return res.data
}

/** A API responde 404 quando a campanha ainda não tem restrição: aqui vira `null`. */
export async function obterRestricao(campanhaId: string): Promise<Restricao | null> {
  try {
    const res = await api.get<Restricao>(`${BASE}/${campanhaId}/restricoes`)
    return res.data
  } catch (err) {
    if (isAxiosError(err) && err.response?.status === 404) return null
    throw err
  }
}

export async function criarRestricao(campanhaId: string, dto: SalvarRestricaoDto): Promise<Restricao> {
  const res = await api.post<Restricao>(`${BASE}/${campanhaId}/restricoes`, dto)
  return res.data
}

export async function atualizarRestricao(campanhaId: string, dto: SalvarRestricaoDto): Promise<Restricao> {
  const res = await api.put<Restricao>(`${BASE}/${campanhaId}/restricoes`, dto)
  return res.data
}

export async function inativarCampanha(id: string): Promise<Campanha> {
  const res = await api.post<Campanha>(`${BASE}/${id}/inativar`)
  return res.data
}

export async function reenviarCampanha(id: string): Promise<Campanha> {
  const res = await api.post<Campanha>(`${BASE}/${id}/reenviar`)
  return res.data
}

/** Pendências devolvidas pela API (400 com `erros`) ao reenviar uma campanha incompleta. */
export function extrairPendenciasDoErro(err: unknown): Pendencia[] {
  if (!isAxiosError(err) || err.response?.status !== 400) return []
  const erros = (err.response.data as { erros?: Pendencia[] } | undefined)?.erros
  return Array.isArray(erros) ? erros.filter((e) => !!e?.mensagem) : []
}

export async function obterDesempenho(id: string): Promise<DesempenhoCampanha> {
  const res = await api.get<unknown>(endpointDesempenhoCampanha(id))
  return validarDesempenhoCampanha(res.data)
}

/** `de`/`ate` no formato yyyy-mm-dd (opcionais). */
export async function obterDesempenhoResumo(de?: string, ate?: string): Promise<DesempenhoResumo> {
  const res = await api.get<DesempenhoResumo>(`${BASE}/desempenho-resumo`, {
    params: { de: de ? `${de}T00:00:00Z` : undefined, ate: ate ? `${ate}T23:59:59Z` : undefined },
  })
  return res.data
}
