import type { AtualizarLojaDto, CriarLojaDto, Loja } from '../types'

// MOCK: backend ainda não expõe nenhum endpoint de Loja (ver docs/CONTEXTO_SISTEMA.md do
// repositório SQUAD-29-BACK — só há scaffolding para Campanhas/Vendas). Quando existir,
// trocar o corpo destas funções por chamadas via `api` (axios), mantendo as assinaturas.
let lojas: Loja[] = [
  { id: '1', nome: 'Loja Shopping Jardins', grupo_lojas_id: 'grupo-1', cidade: 'São Paulo', uf: 'SP', ativo: true },
  { id: '2', nome: 'Loja Centro', grupo_lojas_id: 'grupo-1', cidade: 'Belo Horizonte', uf: 'MG', ativo: true },
  { id: '3', nome: 'Loja Boulevard Shopping', grupo_lojas_id: 'grupo-2', cidade: 'Recife', uf: 'PE', ativo: true },
  { id: '4', nome: 'Loja Praia de Belas', grupo_lojas_id: 'grupo-2', cidade: 'Porto Alegre', uf: 'RS', ativo: false },
  { id: '5', nome: 'Loja Iguatemi', grupo_lojas_id: 'grupo-3', cidade: 'Salvador', uf: 'BA', ativo: true },
  { id: '6', nome: 'Loja Outlet Premium', grupo_lojas_id: 'grupo-3', cidade: 'Itupeva', uf: 'SP', ativo: true },
  { id: '7', nome: 'Loja Park Shopping', grupo_lojas_id: 'grupo-2', cidade: 'Brasília', uf: 'DF', ativo: false },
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
  const nova: Loja = { id: gerarId(), ativo: true, ...dados }
  lojas = [...lojas, nova]
  return nova
}

export async function atualizarLoja(id: string, dados: AtualizarLojaDto): Promise<Loja> {
  await aguardar()
  const existente = lojas.find((loja) => loja.id === id)
  if (!existente) throw new Error('Loja não encontrada.')
  const atualizada: Loja = { ...existente, ...dados }
  lojas = lojas.map((loja) => (loja.id === id ? atualizada : loja))
  return atualizada
}

export async function removerLoja(id: string): Promise<void> {
  await aguardar()
  lojas = lojas.filter((loja) => loja.id !== id)
}
