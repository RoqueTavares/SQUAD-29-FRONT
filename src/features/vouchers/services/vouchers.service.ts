import { api } from '@/lib/api'

export interface VoucherResumoResponse {
  id: string
  codigo: string
  status: string
  campanha_id: string
  campanha_nome: string
  data_geracao: string
  data_validade: string | null
  data_utilizacao: string | null
}

export interface CampanhaOrigemResponse {
  id: string
  nome: string
  descricao: string | null
  data_inicio: string
  data_fim: string
  tipo_beneficio: string
  unidade_valor: string | null
  valor_beneficio: number | null
}

export interface RestricoesVoucherResponse {
  valor_minimo: number | null
  limite_uso_cliente: number | null
  data_inicio_validade: string | null
  data_fim_validade: string | null
  canal_ids: string[]
}

export interface VoucherDetalheResponse {
  id: string
  codigo: string
  status: string
  cliente_id: string
  data_geracao: string
  data_validade: string | null
  data_utilizacao: string | null
  campanha: CampanhaOrigemResponse
  restricoes: RestricoesVoucherResponse | null
}

interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export async function buscarVoucherPorCodigo(codigo: string): Promise<VoucherDetalheResponse> {
  const res = await api.get<VoucherDetalheResponse>(`/api/v1/vouchers/${codigo}`)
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

export async function cancelarVoucher(codigo: string): Promise<void> {
  await api.patch(`/api/v1/vouchers/${codigo}/status`, { novoStatus: 'Cancelado' })
}
