import { api } from '@/lib/api'

// A API serializa e desserializa em camelCase (System.Text.Json padrão do ASP.NET).
export interface ItemTransacaoRequest {
  produtoId: string
  categoriaId?: string | null
  descricao?: string | null
  quantidade: number
  valorUnitario: number
}

export interface RegistrarTransacaoRequest {
  clienteId: string
  vendaId: string
  lojaId: string
  canalId: string
  codigoVoucher?: string | null
  valorTotal?: number | null
  itens: ItemTransacaoRequest[]
}

export interface MotivoVoucherResponse {
  codigo: string
  mensagem: string
}

export interface VoucherAplicadoResponse {
  codigo: string
  aceito: boolean
  motivos: MotivoVoucherResponse[]
}

export interface ItemTransacaoResponse {
  produtoId: string
  categoriaId: string | null
  descricao: string | null
  quantidade: number
  valorUnitario: number
  valorTotal: number
}

export interface TransacaoResponse {
  id: string
  vendaId: string
  clienteId: string
  lojaId: string
  canalId: string
  dataCompra: string
  status: string
  valorTotal: number
  desconto: number
  valorFinal: number
  resultadoVoucher: string
  motivoRejeicaoVoucher: string | null
  voucher: VoucherAplicadoResponse | null
  itens: ItemTransacaoResponse[]
}

export interface ClienteResponse {
  id: string
  cpf: string
  nome: string
}

export async function registrarTransacao(dto: RegistrarTransacaoRequest): Promise<TransacaoResponse> {
  const res = await api.post<TransacaoResponse>('/api/v1/transacoes', {
    ...dto,
    codigoVoucher: dto.codigoVoucher || null,
    valorTotal: dto.valorTotal ?? null,
  })
  return res.data
}

export async function criarOuSincronizarCliente(cpf: string, nome: string): Promise<ClienteResponse> {
  const res = await api.post<ClienteResponse>('/api/v1/clientes', { cpf, nome })
  return res.data
}
