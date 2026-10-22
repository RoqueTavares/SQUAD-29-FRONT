import type { AtualizarLojaDto, CriarLojaDto, Loja } from '../types'

// MOCK: backend ainda não expõe nenhum endpoint de Loja (ver docs/CONTEXTO_SISTEMA.md do
// repositório SQUAD-29-BACK — só há scaffolding para Campanhas/Vendas). Quando existir,
// trocar o corpo destas funções por chamadas via `api` (axios), mantendo as assinaturas.
let lojas: Loja[] = [
  { id: '1', nome: 'Loja Shopping Jardins', grupo_lojas_id: 'grupo-1', cnpj: '12.345.678/0001-01', status: 'Ativo' },
  { id: '2', nome: 'Loja Centro', grupo_lojas_id: 'grupo-1', cnpj: '12.345.678/0002-82', status: 'Ativo' },
  { id: '3', nome: 'Loja Boulevard Shopping', grupo_lojas_id: 'grupo-2', cnpj: '23.456.789/0001-63', status: 'Ativo' },
  { id: '4', nome: 'Loja Praia de Belas', grupo_lojas_id: 'grupo-2', cnpj: '23.456.789/0002-44', status: 'Inativo' },
  { id: '5', nome: 'Loja Iguatemi', grupo_lojas_id: 'grupo-3', cnpj: '34.567.890/0001-25', status: 'Ativo' },
  { id: '6', nome: 'Loja Outlet Premium', grupo_lojas_id: 'grupo-3', cnpj: '34.567.890/0002-06', status: 'Ativo' },
  { id: '7', nome: 'Loja Park Shopping', grupo_lojas_id: 'grupo-2', cnpj: null, status: 'Inativo' },
]

function aguardar(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function gerarId() {
  return Math.random().toString(36).slice(2, 10)
}

export async function listarLojas(): Promise<Loja[]> {
  await aguardar()
  return [...lojas]
}

export async function criarLoja(dados: CriarLojaDto): Promise<Loja> {
  await aguardar()
  const nova: Loja = {
    id: gerarId(),
    nome: dados.nome,
    grupo_lojas_id: dados.grupo_lojas_id,
    cnpj: dados.cnpj || null,
    status: dados.status,
  }
  lojas = [...lojas, nova]
  return nova
}

export async function atualizarLoja(id: string, dados: AtualizarLojaDto): Promise<Loja> {
  await aguardar()
  const existente = lojas.find((loja) => loja.id === id)
  if (!existente) throw new Error('Loja não encontrada.')
  const atualizada: Loja = {
    ...existente,
    ...dados,
    cnpj: dados.cnpj !== undefined ? dados.cnpj || null : existente.cnpj,
  }
  lojas = lojas.map((loja) => (loja.id === id ? atualizada : loja))
  return atualizada
}

export async function removerLoja(id: string): Promise<void> {
  await aguardar()
  lojas = lojas.filter((loja) => loja.id !== id)
}
