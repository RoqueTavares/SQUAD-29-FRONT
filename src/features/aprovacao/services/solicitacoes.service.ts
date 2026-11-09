import { api } from '@/lib/api'
import type { PagedResult } from '@/features/campanhas/types'
import type { SolicitacaoDetalhe, SolicitacaoListaItem } from '../types'

const BASE = '/api/v1/solicitacoes'

export async function listarSolicitacoes(
  status?: string,
  page = 1,
  pageSize = 10
): Promise<PagedResult<SolicitacaoListaItem>> {
  // Sem `status`, a API devolve apenas as "Aguardando análise".
  const res = await api.get<PagedResult<SolicitacaoListaItem>>(BASE, {
    params: { status: status || undefined, page, pageSize },
  })
  return res.data
}

export async function obterSolicitacao(id: string): Promise<SolicitacaoDetalhe> {
  const res = await api.get<SolicitacaoDetalhe>(`${BASE}/${id}`)
  return res.data
}

export async function aprovarSolicitacao(id: string): Promise<SolicitacaoDetalhe> {
  const res = await api.patch<SolicitacaoDetalhe>(`${BASE}/${id}/aprovar`)
  return res.data
}

export async function rejeitarSolicitacao(id: string, justificativa: string): Promise<SolicitacaoDetalhe> {
  const res = await api.patch<SolicitacaoDetalhe>(`${BASE}/${id}/rejeitar`, { justificativa })
  return res.data
}
