import { api } from '@/lib/api'

// A API serializa em camelCase (System.Text.Json padrão do ASP.NET).
export interface VoucherResumoResponse {
  id: string
  codigo: string
  status: string
  campanhaId: string
  campanhaNome: string
  dataGeracao: string
  dataValidade: string | null
  dataUtilizacao: string | null
}

export interface CampanhaOrigemResponse {
  id: string
  nome: string
  descricao: string | null
  dataInicio: string
  dataFim: string
  tipoBeneficio: string
  unidadeValor: string | null
  valorBeneficio: number | null
}

export interface RestricoesVoucherResponse {
  valorMinimo: number | null
  limiteUsoCliente: number | null
  dataInicioValidade: string | null
  dataFimValidade: string | null
  canalIds: string[]
}

export interface VoucherDetalheResponse {
  id: string
  codigo: string
  status: string
  clienteId: string
  dataGeracao: string
  dataValidade: string | null
  dataUtilizacao: string | null
  campanha: CampanhaOrigemResponse
  restricoes: RestricoesVoucherResponse | null
}

export interface VoucherCampanhaResponse extends VoucherResumoResponse {
  clienteId: string
}

export interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export async function buscarVoucherPorCodigo(codigo: string): Promise<VoucherDetalheResponse> {
  const res = await api.get<VoucherDetalheResponse>(`/api/v1/vouchers/${encodeURIComponent(codigo)}`)
  return res.data
}

export async function listarVouchersPorCliente(
  clienteId: string,
  status?: string,
  page = 1,
  pageSize = 10
): Promise<PagedResult<VoucherResumoResponse>> {
  const res = await api.get<PagedResult<VoucherResumoResponse>>(
    `/api/v1/clientes/${clienteId}/vouchers`,
    { params: { status: status || undefined, page, pageSize } }
  )
  return res.data
}

export async function listarVouchersDaCampanha(
  campanhaId: string,
  status?: string,
  page = 1,
  pageSize = 10
): Promise<PagedResult<VoucherCampanhaResponse>> {
  const res = await api.get<PagedResult<VoucherCampanhaResponse>>(
    `/api/v1/campanhas/${campanhaId}/vouchers`,
    { params: { status: status || undefined, page, pageSize } }
  )
  return res.data
}

export async function cancelarVoucher(codigo: string): Promise<void> {
  await api.patch(`/api/v1/vouchers/${encodeURIComponent(codigo)}/status`, { novoStatus: 'Cancelado' })
}

/** Portal do cliente: o cliente é sempre o do token (a API ignora qualquer id). */
export async function listarMeusVouchers(
  status?: string,
  page = 1,
  pageSize = 12
): Promise<PagedResult<VoucherResumoResponse>> {
  const res = await api.get<PagedResult<VoucherResumoResponse>>('/api/v1/meus-vouchers', {
    params: { status: status || undefined, page, pageSize },
  })
  return res.data
}

export async function obterMeuVoucher(codigo: string): Promise<VoucherDetalheResponse> {
  const res = await api.get<VoucherDetalheResponse>(`/api/v1/meus-vouchers/${encodeURIComponent(codigo)}`)
  return res.data
}
