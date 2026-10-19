import type { AtualizarTipoBeneficioDto, CriarTipoBeneficioDto, TipoBeneficio } from '../types'

// MOCK: backend ainda não expõe nenhum endpoint de Tipo_Beneficio (ver
// docs/CONTEXTO_SISTEMA.md do repositório SQUAD-29-BACK). Quando existir, trocar o corpo
// destas funções por chamadas via `api` (axios), mantendo as assinaturas. Seed inicial
// alinhado aos tipos já usados como literais no wizard de campanhas
// (CampaignDashboard.tsx — Step3), só por continuidade visual.
let tiposBeneficio: TipoBeneficio[] = [
  { id: '1', nome: 'Percentual (%)', descricao: 'Desconto em porcentagem sobre o valor total.', categoria: 'desconto', ativo: true, criado_em: '2026-01-12' },
  { id: '2', nome: 'Valor fixo (R$)', descricao: 'Desconto de um valor fixo em reais.', categoria: 'desconto', ativo: true, criado_em: '2026-02-03' },
  { id: '3', nome: 'Frete grátis', descricao: 'Isenção total do valor de frete.', categoria: 'desconto', ativo: true, criado_em: '2026-03-01' },
  { id: '4', nome: 'Cashback', descricao: 'Devolução de parte do valor em créditos para compras futuras.', categoria: 'cashback', ativo: true, criado_em: '2026-04-15' },
  { id: '5', nome: 'Brinde na compra', descricao: 'Produto adicional oferecido junto com a compra.', categoria: 'brinde', ativo: true, criado_em: '2026-05-20' },
  { id: '6', nome: 'Cupom de aniversário', descricao: 'Desconto especial concedido no mês de aniversário do cliente.', categoria: 'desconto', ativo: false, criado_em: '2026-06-10' },
  { id: '7', nome: 'Programa de pontos', descricao: 'Acúmulo de pontos conversíveis em cashback futuro.', categoria: 'cashback', ativo: false, criado_em: '2026-07-22' },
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
    ativo: true,
    criado_em: new Date().toISOString().slice(0, 10),
    ...dados,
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
  const atualizado: TipoBeneficio = { ...existente, ...dados }
  tiposBeneficio = tiposBeneficio.map((tipo) => (tipo.id === id ? atualizado : tipo))
  return atualizado
}

export async function removerTipoBeneficio(id: string): Promise<void> {
  await aguardar()
  tiposBeneficio = tiposBeneficio.filter((tipo) => tipo.id !== id)
}
