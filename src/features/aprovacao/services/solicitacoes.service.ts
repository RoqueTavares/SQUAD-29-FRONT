import type { SolicitacaoListaItem } from '../types'

// MOCK: o backend ainda não expõe endpoint de Solicitacao_Publicacao (ver docs/CONTEXTO_SISTEMA.md
// do repositório SQUAD-29-BACK). Quando existir, trocar o corpo desta função por uma chamada via
// `api` (axios), mantendo a assinatura.
//
// Os ids 1, 2 e 3 são as mesmas solicitações pendentes do AppContext, para que "Analisar" abra a
// tela de detalhe (/aprovacao/:id). As já decididas servem de histórico para o filtro de status.
const SOLICITACOES: SolicitacaoListaItem[] = [
  {
    id: '1',
    campanha_id: '1',
    campanha_nome: 'Retenção de Clientes de Alto Valor',
    administrador_nome: 'Bruna Costa',
    periodo_inicio: '2026-10-01',
    periodo_fim: '2026-12-31',
    data_solicitacao: '2026-10-14',
    status: 'Aguardando análise',
  },
  {
    id: '2',
    campanha_id: '4',
    campanha_nome: 'Black Friday 2026',
    administrador_nome: 'Bruna Costa',
    periodo_inicio: '2026-11-27',
    periodo_fim: '2026-11-30',
    data_solicitacao: '2026-10-13',
    status: 'Aguardando análise',
  },
  {
    id: '3',
    campanha_id: '2',
    campanha_nome: 'Promoção de Boas-vindas',
    administrador_nome: 'Mariana Lima',
    periodo_inicio: '2026-10-01',
    periodo_fim: '2026-11-30',
    data_solicitacao: '2026-10-12',
    status: 'Aguardando análise',
  },
  {
    id: '4',
    campanha_id: '7',
    campanha_nome: 'Cyber Monday',
    administrador_nome: 'Mariana Lima',
    periodo_inicio: '2026-12-02',
    periodo_fim: '2026-12-02',
    data_solicitacao: '2026-10-08',
    status: 'Aprovada',
  },
  {
    id: '5',
    campanha_id: '6',
    campanha_nome: 'Promoção de Aniversário',
    administrador_nome: 'Bruna Costa',
    periodo_inicio: '2026-09-15',
    periodo_fim: '2026-09-22',
    data_solicitacao: '2026-09-01',
    status: 'Aprovada',
  },
  {
    id: '6',
    campanha_id: '8',
    campanha_nome: 'Frete Grátis Fim de Semana',
    administrador_nome: 'Bruna Costa',
    periodo_inicio: '2026-09-05',
    periodo_fim: '2026-09-07',
    data_solicitacao: '2026-08-28',
    status: 'Rejeitada',
  },
  {
    id: '7',
    campanha_id: '5',
    campanha_nome: 'Dia das Mães',
    administrador_nome: 'Mariana Lima',
    periodo_inicio: '2026-05-05',
    periodo_fim: '2026-05-12',
    data_solicitacao: '2026-04-20',
    status: 'Aprovada',
  },
]

function aguardar(ms = 500) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function listarSolicitacoes(): Promise<SolicitacaoListaItem[]> {
  await aguardar()
  return [...SOLICITACOES].sort((a, b) => b.data_solicitacao.localeCompare(a.data_solicitacao))
}
