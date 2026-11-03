import type { CampanhaDetalhe } from '../types'

// MOCK: o SQUAD-29-BACK já expõe `GET /campanhas/{id}` e `PATCH /campanhas/{id}/status`
// (CampanhasController), mas o campo de autenticação/integração do front com a API real ainda
// não chegou nesta tela (ver AppContext, que mantém a lista de campanhas só em memória). Quando
// a integração existir, trocar o corpo destas funções por chamadas via `api` (axios), mantendo
// as assinaturas. Os ids e nomes batem com os de `AppContext.CAMPANHAS_INICIAIS`, para abrir o
// detalhe certo a partir da lista de campanhas (F09).
let campanhas: CampanhaDetalhe[] = [
  {
    id: '1',
    nome: 'Retenção de Clientes de Alto Valor',
    data_inicio: '2026-10-01',
    data_fim: '2026-12-31',
    status: 'Ativa',
    beneficio: '20% OFF',
    vouchers_total: 500,
    vouchers_usados: 156,
    grupo_lojas_id: 'grupo-1',
    loja_ids: ['1', '2'],
  },
  {
    id: '2',
    nome: 'Promoção de Boas-vindas',
    data_inicio: '2026-10-01',
    data_fim: '2026-11-30',
    status: 'Aguardando análise',
    beneficio: 'R$ 30 OFF',
    vouchers_total: 300,
    vouchers_usados: 82,
    grupo_lojas_id: 'grupo-2',
    loja_ids: ['3', '4', '7'],
  },
  {
    id: '3',
    nome: 'Campanha de Verão',
    data_inicio: '2026-01-01',
    data_fim: '2026-02-28',
    status: 'Rascunho',
    beneficio: 'Frete grátis',
    vouchers_total: 240,
    vouchers_usados: 0,
    grupo_lojas_id: 'grupo-3',
    loja_ids: ['5', '6'],
  },
  {
    id: '4',
    nome: 'Black Friday 2026',
    data_inicio: '2026-11-27',
    data_fim: '2026-11-30',
    status: 'Aguardando análise',
    beneficio: '30% OFF',
    vouchers_total: 2000,
    vouchers_usados: 0,
    grupo_lojas_id: 'grupo-1',
    loja_ids: ['1', '2'],
  },
  {
    id: '5',
    nome: 'Dia das Mães',
    data_inicio: '2026-05-05',
    data_fim: '2026-05-12',
    status: 'Inativa',
    beneficio: 'R$ 50 OFF',
    vouchers_total: 400,
    vouchers_usados: 318,
    grupo_lojas_id: 'grupo-2',
    loja_ids: ['3', '7'],
  },
  {
    id: '6',
    nome: 'Promoção de Aniversário',
    data_inicio: '2026-09-15',
    data_fim: '2026-09-22',
    status: 'Inativa',
    beneficio: '15% OFF',
    vouchers_total: 250,
    vouchers_usados: 201,
    grupo_lojas_id: 'grupo-3',
    loja_ids: ['5'],
  },
  {
    id: '7',
    nome: 'Cyber Monday',
    data_inicio: '2026-12-02',
    data_fim: '2026-12-02',
    status: 'Ativa',
    beneficio: 'R$ 80 OFF',
    vouchers_total: 1000,
    vouchers_usados: 0,
    grupo_lojas_id: 'grupo-1',
    loja_ids: ['2'],
  },
]

function aguardar(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Retorna `null` quando a campanha não existe (a tela mostra "não encontrada"). */
export async function obterCampanha(id: string): Promise<CampanhaDetalhe | null> {
  await aguardar()
  return campanhas.find((c) => c.id === id) ?? null
}

/** F09: botão de ativar/inativar — espelha `PATCH /campanhas/{id}/status`. */
export async function alterarStatusCampanha(
  id: string,
  novoStatus: 'Ativa' | 'Inativa'
): Promise<CampanhaDetalhe> {
  await aguardar()
  const existente = campanhas.find((c) => c.id === id)
  if (!existente) throw new Error('Campanha não encontrada.')
  const atualizada = { ...existente, status: novoStatus }
  campanhas = campanhas.map((c) => (c.id === id ? atualizada : c))
  return atualizada
}
