import type { AtualizarTipoBeneficioDto, CriarTipoBeneficioDto, TipoBeneficio } from '../types'

// MOCK: a API real (TiposBeneficioController, SQUAD-29-BACK) já existe, mas a troca para
// chamadas via `api` (axios) depende de alinhamento do squad sobre CORS e papéis de acesso.
// Quando a integração acontecer, trocar o corpo destas funções, mantendo as assinaturas.
let tiposBeneficio: TipoBeneficio[] = [
  { id: '1', codigo: 'PERCENTUAL', nome: 'Percentual (%)', descricao: 'Desconto em porcentagem sobre o valor total.', unidade_valor: 'Percentual', ativo: true, criado_em: '2026-01-12' },
  { id: '2', codigo: 'VALOR_FIXO', nome: 'Valor fixo (R$)', descricao: 'Desconto de um valor fixo em reais.', unidade_valor: 'Valor fixo', ativo: true, criado_em: '2026-02-03' },
  { id: '3', codigo: 'FRETE_GRATIS', nome: 'Frete grátis', descricao: 'Isenção total do valor de frete.', unidade_valor: null, ativo: true, criado_em: '2026-03-01' },
  { id: '4', codigo: 'CASHBACK', nome: 'Cashback', descricao: 'Devolução de parte do valor em créditos para compras futuras.', unidade_valor: 'Percentual', ativo: true, criado_em: '2026-04-15' },
  { id: '5', codigo: 'BRINDE', nome: 'Brinde na compra', descricao: 'Produto adicional oferecido junto com a compra.', unidade_valor: null, ativo: true, criado_em: '2026-05-20' },
  { id: '6', codigo: 'CUPOM_ANIVERSARIO', nome: 'Cupom de aniversário', descricao: 'Desconto especial concedido no mês de aniversário do cliente.', unidade_valor: 'Percentual', ativo: false, criado_em: '2026-06-10' },
  { id: '7', codigo: 'PONTOS', nome: 'Programa de pontos', descricao: 'Acúmulo de pontos conversíveis em cashback futuro.', unidade_valor: 'Pontos', ativo: false, criado_em: '2026-07-22' },
]

function aguardar(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function gerarId() {
  return Math.random().toString(36).slice(2, 10)
}

export async function listarTiposBeneficio(): Promise<TipoBeneficio[]> {
  await aguardar()
  return [...tiposBeneficio]
}

export async function criarTipoBeneficio(dados: CriarTipoBeneficioDto): Promise<TipoBeneficio> {
  await aguardar()
  const novo: TipoBeneficio = {
    id: gerarId(),
    codigo: dados.codigo,
    nome: dados.nome,
    descricao: dados.descricao || null,
    unidade_valor: dados.unidade_valor || null,
    ativo: dados.ativo ?? true,
    criado_em: new Date().toISOString().slice(0, 10),
  }
  tiposBeneficio = [...tiposBeneficio, novo]
  return novo
}

export async function atualizarTipoBeneficio(
  id: string,
  dados: AtualizarTipoBeneficioDto
): Promise<TipoBeneficio> {
  await aguardar()
  const existente = tiposBeneficio.find((tipo) => tipo.id === id)
  if (!existente) throw new Error('Tipo de benefício não encontrado.')
  const atualizado: TipoBeneficio = {
    ...existente,
    ...dados,
    descricao: dados.descricao !== undefined ? dados.descricao || null : existente.descricao,
    unidade_valor: dados.unidade_valor !== undefined ? dados.unidade_valor || null : existente.unidade_valor,
  }
  tiposBeneficio = tiposBeneficio.map((tipo) => (tipo.id === id ? atualizado : tipo))
  return atualizado
}

export async function removerTipoBeneficio(id: string): Promise<void> {
  await aguardar()
  tiposBeneficio = tiposBeneficio.filter((tipo) => tipo.id !== id)
}
