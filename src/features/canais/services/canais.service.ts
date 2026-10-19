import type { AtualizarCanalDto, Canal, CriarCanalDto } from '../types'

// MOCK: backend ainda não expõe nenhum endpoint de Canal (ver docs/CONTEXTO_SISTEMA.md do
// repositório SQUAD-29-BACK). Quando existir, trocar o corpo destas funções por chamadas
// via `api` (axios), mantendo as assinaturas. Seed inicial alinhado aos canais já citados
// no wizard de campanhas (CampaignDashboard.tsx), só por continuidade visual.
let canais: Canal[] = [
  { id: '1', nome: 'E-commerce', descricao: 'Vendas realizadas pelo site ou loja virtual.', ativo: true, criado_em: '2026-01-10' },
  { id: '2', nome: 'Aplicativo', descricao: 'Vendas realizadas pelo aplicativo mobile.', ativo: true, criado_em: '2026-01-22' },
  { id: '3', nome: 'Loja física', descricao: 'Vendas realizadas presencialmente nas lojas.', ativo: true, criado_em: '2026-02-05' },
  { id: '4', nome: 'Televendas', descricao: 'Vendas realizadas por telefone.', ativo: false, criado_em: '2026-03-14' },
  { id: '5', nome: 'Marketplace', descricao: 'Vendas via marketplaces parceiros.', ativo: true, criado_em: '2026-04-02' },
  { id: '6', nome: 'WhatsApp', descricao: 'Vendas iniciadas por atendimento via WhatsApp.', ativo: true, criado_em: '2026-05-18' },
  { id: '7', nome: 'Catálogo impresso', descricao: 'Vendas originadas de catálogos físicos distribuídos em eventos.', ativo: false, criado_em: '2026-06-30' },
  { id: '8', nome: 'Quiosque', descricao: 'Vendas realizadas em quiosques de shopping.', ativo: true, criado_em: '2026-08-09' },
]

function aguardar(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function gerarId() {
  return Math.random().toString(36).slice(2, 10)
}

export async function listarCanais(): Promise<Canal[]> {
  await aguardar()
  return [...canais]
}

export async function criarCanal(dados: CriarCanalDto): Promise<Canal> {
  await aguardar()
  const novo: Canal = { id: gerarId(), ativo: true, criado_em: new Date().toISOString().slice(0, 10), ...dados }
  canais = [...canais, novo]
  return novo
}

export async function atualizarCanal(id: string, dados: AtualizarCanalDto): Promise<Canal> {
  await aguardar()
  const existente = canais.find((canal) => canal.id === id)
  if (!existente) throw new Error('Canal não encontrado.')
  const atualizado: Canal = { ...existente, ...dados }
  canais = canais.map((canal) => (canal.id === id ? atualizado : canal))
  return atualizado
}

export async function removerCanal(id: string): Promise<void> {
  await aguardar()
  canais = canais.filter((canal) => canal.id !== id)
}
