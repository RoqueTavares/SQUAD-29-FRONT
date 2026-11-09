import { api } from '@/lib/api'

export interface ItemTransacaoRequest {
  produto_id: string
  categoria_id?: string | null
  descricao?: string | null
  quantidade: number
  valor_unitario: number
}

export interface RegistrarTransacaoRequest {
  cliente_id: string
  venda_id: string
  loja_id: string
  canal_id: string
  codigo_voucher?: string | null
  valor_total?: number | null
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
  produto_id: string
  categoria_id: string | null
  descricao: string | null
  quantidade: number
  valor_unitario: number
  valor_total: number
}

export interface TransacaoResponse {
  id: string
  venda_id: string
  cliente_id: string
  loja_id: string
  canal_id: string
  data_compra: string
  status: string
  valor_total: number
  desconto: number
  valor_final: number
  resultado_voucher: string
  motivo_rejeicao_voucher: string | null
  voucher: VoucherAplicadoResponse | null
  itens: ItemTransacaoResponse[]
}

export async function registrarTransacao(dto: RegistrarTransacaoRequest): Promise<TransacaoResponse> {
  const payload = {
    clienteId: dto.cliente_id,
    vendaId: dto.venda_id,
    lojaId: dto.loja_id,
    canalId: dto.canal_id,
    codigoVoucher: dto.codigo_voucher || null,
    valorTotal: dto.valor_total ?? null,
    itens: dto.itens.map((it) => ({
      produtoId: it.produto_id,
      categoriaId: it.categoria_id || null,
      descricao: it.descricao || null,
      quantidade: it.quantidade,
      valorUnitario: it.valor_unitario,
    })),
  }
  const res = await api.post<TransacaoResponse>('/api/v1/transacoes', payload)
  return res.data
}

export async function criarOuSincronizarCliente(cpf: string, nome: string) {
  const res = await api.post<{ id: string; cpf: string; nome: string }>(
    '/api/v1/clientes',
    { cpf, nome }
  )
  return res.data
}
