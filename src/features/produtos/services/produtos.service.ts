import type { Produto } from '../types'

// MOCK: B20 (busca de produtos) e B32 (seed do catálogo) não têm nenhum vestígio no
// SQUAD-29-BACK — nem entidade de domínio, nem controller, nem branch, nem menção no
// docs/CONTEXTO_SISTEMA.md (diferente de outras features desta tela, como Cliente/B04, que pelo
// menos existem numa branch não mergeada). O contrato abaixo (campos, busca por nome/código) é
// uma suposição razoável, não algo confirmado com o time de backend — revisar quando B20/B32
// existirem de verdade.
const CATALOGO: Produto[] = [
  { id: 'produto-1', codigo: 'SKU-1001', nome: 'Tênis Esportivo Runner', preco: 299.9 },
  { id: 'produto-2', codigo: 'SKU-1002', nome: 'Camiseta Básica Algodão', preco: 59.9 },
  { id: 'produto-3', codigo: 'SKU-1003', nome: 'Calça Jeans Slim', preco: 189.9 },
  { id: 'produto-4', codigo: 'SKU-1004', nome: 'Jaqueta Corta-Vento', preco: 249.5 },
  { id: 'produto-5', codigo: 'SKU-1005', nome: 'Boné Aba Curva', preco: 49.9 },
  { id: 'produto-6', codigo: 'SKU-1006', nome: 'Mochila Executiva', preco: 179.0 },
  { id: 'produto-7', codigo: 'SKU-1007', nome: 'Meia Cano Alto (par)', preco: 19.9 },
  { id: 'produto-8', codigo: 'SKU-1008', nome: 'Relógio Digital Esportivo', preco: 149.9 },
]

function aguardar(ms = 300) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Busca por nome ou código (B20). Termo vazio devolve o catálogo inteiro (seed, B32). */
export async function buscarProdutos(termo: string): Promise<Produto[]> {
  await aguardar()
  const busca = termo.trim().toLowerCase()
  if (!busca) return CATALOGO
  return CATALOGO.filter(
    (produto) => produto.nome.toLowerCase().includes(busca) || produto.codigo.toLowerCase().includes(busca)
  )
}
