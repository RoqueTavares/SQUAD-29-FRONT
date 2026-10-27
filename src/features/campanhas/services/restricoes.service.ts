import type { RestricaoCampanha } from '../types'

// MOCK: o SQUAD-29-BACK tem os endpoints de restrição implementados na branch
// `feat/b16-validador-restricoes` (que inclui a `feat/b15-endpoints-restricoes`) — ainda não
// mergeada em `developer`. RestricoesController: GET/POST/PUT
// "api/v1/campanhas/{id}/restricoes" (note o prefixo "api/v1/": o CampanhasController já
// mergeado em developer ainda usa só "/campanhas", sem prefixo — confirmar o path quando a
// branch for integrada, pode mudar). Quando a API estiver disponível, trocar o corpo destas
// funções por chamadas via `api` (axios): POST quando `obterRestricao` retornar `null`
// (criar), PUT quando já existir (o POST real rejeita com 409 "RESTRICAO_JA_EXISTE" se chamado
// de novo) — mantendo as assinaturas destas duas funções.
let restricoes: RestricaoCampanha[] = [
  {
    campanha_id: '1',
    valor_minimo: 100,
    limite_uso_cliente: 1,
    data_inicio_validade: '2026-10-01',
    data_fim_validade: '2026-12-31',
    canais: ['1'],
  },
  {
    campanha_id: '7',
    valor_minimo: 400,
    limite_uso_cliente: 1,
    data_inicio_validade: '2026-12-02',
    data_fim_validade: '2026-12-02',
    canais: [],
  },
]

function aguardar(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Retorna `null` quando a campanha ainda não tem restrição salva (formulário abre em branco). */
export async function obterRestricao(campanhaId: string): Promise<RestricaoCampanha | null> {
  await aguardar()
  return restricoes.find((r) => r.campanha_id === campanhaId) ?? null
}

export async function salvarRestricao(
  campanhaId: string,
  dados: Omit<RestricaoCampanha, 'campanha_id'>
): Promise<RestricaoCampanha> {
  await aguardar()
  const atualizada: RestricaoCampanha = { campanha_id: campanhaId, ...dados }
  const existe = restricoes.some((r) => r.campanha_id === campanhaId)
  restricoes = existe
    ? restricoes.map((r) => (r.campanha_id === campanhaId ? atualizada : r))
    : [...restricoes, atualizada]
  return atualizada
}
