// A API serializa em camelCase. Valores de status continuam em definição pelo time (PENDENTE),
// por isso `status` é string e a interface trata valores desconhecidos de forma neutra.
export type SituacaoCampanha = 'Inativa' | 'Agendada' | 'Ativa' | 'Encerrada'

export interface Campanha {
  id: string
  nome: string
  dataInicio: string
  dataFim: string
  status: string
  grupoLojasId: string
  tipoBeneficioId: string
  lojaIds: string[]
  canalIds: string[]
  dataPublicacao: string | null
  situacao: SituacaoCampanha
  createdAt: string
  updatedAt: string
  valorBeneficio: number | null
  /** Teto do desconto em R$ (opcional): limita, por exemplo, 20% de uma compra muito alta. */
  valorMaximoDesconto?: number | null
  /** Motivo da rejeição, quando a API o expõe (ainda opcional no contrato). */
  justificativaRejeicao?: string | null
}

export interface CriarCampanhaDto {
  nome: string
  dataInicio: string
  dataFim: string
  grupoLojasId: string
  tipoBeneficioId: string
  lojaIds: string[]
  canalIds: string[]
  valorBeneficio: number | null
  valorMaximoDesconto?: number | null
}

export type AtualizarCampanhaDto = Partial<CriarCampanhaDto>

export type TipoRegraCodigo = 'VALOR_MINIMO' | 'ITEM_ESPECIFICO' | 'CATEGORIA'

export const TIPOS_REGRA: { value: TipoRegraCodigo; label: string; descricao: string }[] = [
  {
    value: 'VALOR_MINIMO',
    label: 'Valor mínimo de compra',
    descricao: 'A compra precisa atingir um valor mínimo.',
  },
  {
    value: 'ITEM_ESPECIFICO',
    label: 'Produto específico',
    descricao: 'O carrinho precisa conter ao menos um dos produtos informados.',
  },
  {
    value: 'CATEGORIA',
    label: 'Categoria de produtos',
    descricao: 'O carrinho precisa conter item de ao menos uma das categorias informadas.',
  },
]

export function rotuloTipoRegra(tipo: string): string {
  return TIPOS_REGRA.find((t) => t.value === tipo)?.label ?? tipo
}

export interface CampanhaRegra {
  id: string
  campanhaId: string
  tipo: string
  descricao: string | null
  valor: number | null
  produtoIds: string[]
  categoriaIds: string[]
  createdAt: string
  updatedAt: string
}

export interface SalvarRegraDto {
  tipo: TipoRegraCodigo
  descricao?: string | null
  valor?: number | null
  produtoIds?: string[]
  categoriaIds?: string[]
}

export interface CanalRestricao {
  id: string
  nome: string
}

export interface Restricao {
  campanhaId: string
  valorMinimo: number | null
  limiteUsoCliente: number | null
  dataInicioValidade: string | null
  dataFimValidade: string | null
  canais: CanalRestricao[]
}

export interface SalvarRestricaoDto {
  valorMinimo: number | null
  limiteUsoCliente: number | null
  dataInicioValidade: string | null
  dataFimValidade: string | null
  canais: string[]
}

export interface Pendencia {
  campo: string | null
  codigo: string
  mensagem: string
}

export interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

// Status que a API aceita editar/excluir (CampanhaService.StatusEditaveis).
export function campanhaEditavel(status: string): boolean {
  return status === 'Rascunho' || status === 'Aguardando análise'
}

// Status em que a campanha já foi publicada e pode ser inativada (PENDENTE: valores de status em definição).
export function campanhaPublicada(status: string): boolean {
  return status === 'Aprovada' || status === 'Ativa'
}

export function campanhaRejeitada(status: string): boolean {
  return status === 'Rejeitada'
}

export interface DesempenhoCampanha {
  gerados: number
  utilizados: number
  expirados: number
  clientesContemplados: number
  taxaUtilizacao: number
}

export interface DesempenhoItem {
  campanhaId: string
  nome: string
  status: string
  gerados: number
  utilizados: number
  expirados: number
  cancelados: number
  clientesContemplados: number
  taxaUtilizacao: number
  descontoTotal: number
}

export interface DesempenhoResumo {
  de: string | null
  ate: string | null
  totalCampanhas: number
  gerados: number
  porStatus: { disponivel: number; utilizado: number; expirado: number; cancelado: number }
  clientesContemplados: number
  taxaUtilizacao: number
  descontoTotal: number
  topCampanhas: DesempenhoItem[]
  porCampanha: DesempenhoItem[]
}
