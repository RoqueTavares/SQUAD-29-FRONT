import type { AtualizarBandeiraDto, Bandeira, CriarBandeiraDto } from '../types'

// MOCK: o SQUAD-29-BACK tem o endpoint real na branch `feature/B33-grupos-lojas`
// (GruposLojasController, "api/v1/grupos-lojas") — ainda não mergeada em `developer`. Quando a
// integração acontecer, trocar o corpo destas funções por chamadas via `api` (axios), mantendo
// as assinaturas. Ids alinhados aos já usados em `grupo_lojas_id` nos registros mockados de Loja
// (`src/features/lojas/services/lojas.service.ts`), que antes apontavam para o placeholder
// `GRUPOS_LOJAS_MOCK` (removido de `src/features/lojas/types.ts` agora que este CRUD existe).
let bandeiras: Bandeira[] = [
  { id: 'grupo-1', nome: 'Grupo Centro-Sul', criado_em: '2026-01-05T10:00:00.000Z', atualizado_em: null },
  { id: 'grupo-2', nome: 'Grupo Norte-Nordeste', criado_em: '2026-01-12T10:00:00.000Z', atualizado_em: null },
  { id: 'grupo-3', nome: 'Grupo Franquias', criado_em: '2026-02-01T10:00:00.000Z', atualizado_em: null },
]

function aguardar(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function gerarId() {
  return Math.random().toString(36).slice(2, 10)
}

export async function listarBandeiras(): Promise<Bandeira[]> {
  await aguardar()
  return [...bandeiras]
}

export async function criarBandeira(dados: CriarBandeiraDto): Promise<Bandeira> {
  await aguardar()
  const nova: Bandeira = {
    id: gerarId(),
    nome: dados.nome,
    criado_em: new Date().toISOString(),
    atualizado_em: null,
  }
  bandeiras = [...bandeiras, nova]
  return nova
}

export async function atualizarBandeira(id: string, dados: AtualizarBandeiraDto): Promise<Bandeira> {
  await aguardar()
  const existente = bandeiras.find((bandeira) => bandeira.id === id)
  if (!existente) throw new Error('Bandeira não encontrada.')
  const atualizada: Bandeira = { ...existente, ...dados, atualizado_em: new Date().toISOString() }
  bandeiras = bandeiras.map((bandeira) => (bandeira.id === id ? atualizada : bandeira))
  return atualizada
}

export async function removerBandeira(id: string): Promise<void> {
  await aguardar()
  bandeiras = bandeiras.filter((bandeira) => bandeira.id !== id)
}
