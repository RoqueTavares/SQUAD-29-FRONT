import { obterUsuario } from '@/lib/sessao'
import { ErroSolicitacao } from '../erros'
import type { SolicitacaoDetalhe, SolicitacaoListaItem } from '../types'

// MOCK: o backend ainda não expõe endpoint de Solicitacao_Publicacao (B11; ver aba 3.2 do
// documento ANOTAÇÕES - RSIV e docs/CONTEXTO_SISTEMA.md do SQUAD-29-BACK). Quando existir,
// trocar o corpo destas funções por chamadas via `api` (axios), mantendo as assinaturas:
//   GET   /solicitacoes-publicacao            → listarSolicitacoes
//   GET   /solicitacoes-publicacao/{id}       → obterSolicitacao
//   PATCH /solicitacoes-publicacao/{id}/aprovar  → aprovarSolicitacao
//   PATCH /solicitacoes-publicacao/{id}/rejeitar → rejeitarSolicitacao
//
// Os ids de campanha batem com o AppContext, para a decisão atualizar o status da campanha.
// A solicitação 2 (Black Friday) está propositalmente incompleta, para exibir o aviso de
// configuração faltando.
let solicitacoes: SolicitacaoDetalhe[] = [
  {
    id: '1',
    campanha_id: '1',
    campanha_nome: 'Retenção de Clientes de Alto Valor',
    administrador_nome: 'Bruna Costa',
    periodo_inicio: '2026-10-01',
    periodo_fim: '2026-12-31',
    data_solicitacao: '2026-10-14',
    status: 'Aguardando análise',
    descricao:
      'Campanha de retenção voltada a clientes de alto valor com histórico de compras recorrentes, oferecendo desconto progressivo como incentivo à fidelidade.',
    beneficio: { tipo: 'Percentual', valor: '20% de desconto' },
    limite_vouchers: 5000,
    mecanica: {
      tipo: 'Valor mínimo de compra',
      combinacao: 'todas',
      condicoes: ['Compra igual ou superior a R$ 100,00', 'Cliente pertence ao segmento Premium'],
      segmento_cliente: 'Clientes Premium',
    },
    restricoes: {
      compra_minima: 100,
      limite_por_cliente: 1,
      canais: ['Online'],
      uso_inicio: '2026-10-01',
      uso_fim: '2026-12-31',
    },
    analise: null,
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
    descricao: null,
    beneficio: { tipo: 'Percentual', valor: '30% de desconto' },
    limite_vouchers: 2000,
    mecanica: {
      tipo: 'Valor mínimo de compra',
      combinacao: 'todas',
      condicoes: [],
      segmento_cliente: null,
    },
    restricoes: {
      compra_minima: 200,
      limite_por_cliente: null,
      canais: [],
      uso_inicio: '2026-11-27',
      uso_fim: '2026-11-30',
    },
    analise: null,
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
    descricao: 'Desconto fixo na primeira compra de novos clientes cadastrados no programa.',
    beneficio: { tipo: 'Valor fixo', valor: 'R$ 30,00 de desconto' },
    limite_vouchers: 300,
    mecanica: {
      tipo: 'Primeira compra',
      combinacao: 'qualquer',
      condicoes: ['Cliente sem compras anteriores', 'Cadastro realizado nos últimos 30 dias'],
      segmento_cliente: 'Novos clientes',
    },
    restricoes: {
      compra_minima: 80,
      limite_por_cliente: 1,
      canais: ['Online', 'Aplicativo'],
      uso_inicio: '2026-10-01',
      uso_fim: '2026-11-30',
    },
    analise: null,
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
    descricao: 'Desconto de um dia para compras online na Cyber Monday.',
    beneficio: { tipo: 'Valor fixo', valor: 'R$ 80,00 de desconto' },
    limite_vouchers: 1000,
    mecanica: {
      tipo: 'Valor mínimo de compra',
      combinacao: 'todas',
      condicoes: ['Compra igual ou superior a R$ 400,00'],
      segmento_cliente: null,
    },
    restricoes: {
      compra_minima: 400,
      limite_por_cliente: 1,
      canais: ['Online'],
      uso_inicio: '2026-12-02',
      uso_fim: '2026-12-02',
    },
    analise: { gestor_nome: 'Rafael Almeida', data_decisao: '2026-10-09T09:40:00', justificativa: null },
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
    descricao: 'Desconto na semana de aniversário da loja.',
    beneficio: { tipo: 'Percentual', valor: '15% de desconto' },
    limite_vouchers: 250,
    mecanica: {
      tipo: 'Categoria de produtos',
      combinacao: 'qualquer',
      condicoes: ['Compra de itens da categoria Eletrônicos', 'Compra de itens da categoria Casa'],
      segmento_cliente: null,
    },
    restricoes: {
      compra_minima: null,
      limite_por_cliente: 2,
      canais: ['Loja física', 'Online'],
      uso_inicio: '2026-09-15',
      uso_fim: '2026-09-22',
    },
    analise: { gestor_nome: 'Rafael Almeida', data_decisao: '2026-09-03T11:05:00', justificativa: null },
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
    descricao: 'Frete grátis em qualquer compra durante o fim de semana.',
    beneficio: { tipo: 'Frete grátis', valor: null },
    limite_vouchers: null,
    mecanica: {
      tipo: 'Valor mínimo de compra',
      combinacao: 'todas',
      condicoes: ['Qualquer valor de compra'],
      segmento_cliente: null,
    },
    restricoes: {
      compra_minima: null,
      limite_por_cliente: null,
      canais: ['Online'],
      uso_inicio: '2026-09-05',
      uso_fim: '2026-09-07',
    },
    analise: {
      gestor_nome: 'Rafael Almeida',
      data_decisao: '2026-08-30T16:20:00',
      justificativa: 'Sem limite de vouchers nem valor mínimo: o custo de frete fica sem controle.',
    },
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
    descricao: 'Desconto em presentes na semana do Dia das Mães.',
    beneficio: { tipo: 'Valor fixo', valor: 'R$ 50,00 de desconto' },
    limite_vouchers: 400,
    mecanica: {
      tipo: 'Valor mínimo de compra',
      combinacao: 'todas',
      condicoes: ['Compra igual ou superior a R$ 250,00'],
      segmento_cliente: null,
    },
    restricoes: {
      compra_minima: 250,
      limite_por_cliente: 1,
      canais: ['Loja física', 'Online'],
      uso_inicio: '2026-05-05',
      uso_fim: '2026-05-12',
    },
    analise: { gestor_nome: 'Rafael Almeida', data_decisao: '2026-04-22T10:15:00', justificativa: null },
  },
]

function aguardar(ms = 500) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Data e hora locais da decisão, no formato AAAA-MM-DDTHH:mm:00 (Q01: "gestor e data/hora
 * gravados"). Monta a string a partir dos componentes locais em vez de `toISOString()`, que
 * converte para UTC e poderia mudar o dia/horário exibido.
 */
function agora() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`
}

function paraItemDeLista(s: SolicitacaoDetalhe): SolicitacaoListaItem {
  return {
    id: s.id,
    campanha_id: s.campanha_id,
    campanha_nome: s.campanha_nome,
    administrador_nome: s.administrador_nome,
    periodo_inicio: s.periodo_inicio,
    periodo_fim: s.periodo_fim,
    data_solicitacao: s.data_solicitacao,
    status: s.status,
    analise: s.analise,
  }
}

// Simula as respostas da API: 403 sem papel de Gestor, 404 inexistente e 409 já decidida.
function buscarPendente(id: string): SolicitacaoDetalhe {
  // US002: apenas gestores podem aprovar ou rejeitar (a API checa o papel no token).
  if (obterUsuario()?.papel !== 'gestor') {
    throw new ErroSolicitacao('Apenas gestores podem decidir solicitações.', 403)
  }
  const solicitacao = solicitacoes.find((s) => s.id === id)
  if (!solicitacao) throw new ErroSolicitacao('Solicitação não encontrada.', 404)
  // US002: só dá para decidir uma solicitação que ainda está "Aguardando análise".
  if (solicitacao.status !== 'Aguardando análise') {
    throw new ErroSolicitacao('Esta solicitação já foi analisada.', 409)
  }
  return solicitacao
}

function atualizar(id: string, dados: Partial<SolicitacaoDetalhe>): SolicitacaoDetalhe {
  solicitacoes = solicitacoes.map((s) => (s.id === id ? { ...s, ...dados } : s))
  return solicitacoes.find((s) => s.id === id)!
}

export async function listarSolicitacoes(): Promise<SolicitacaoListaItem[]> {
  await aguardar()
  return solicitacoes
    .map(paraItemDeLista)
    .sort((a, b) => b.data_solicitacao.localeCompare(a.data_solicitacao))
}

/** Retorna `null` quando a solicitação não existe (a tela mostra "não encontrada"). */
export async function obterSolicitacao(id: string): Promise<SolicitacaoDetalhe | null> {
  await aguardar()
  return solicitacoes.find((s) => s.id === id) ?? null
}

export async function aprovarSolicitacao(id: string, gestorNome: string): Promise<SolicitacaoDetalhe> {
  await aguardar()
  buscarPendente(id)
  return atualizar(id, {
    status: 'Aprovada',
    analise: { gestor_nome: gestorNome, data_decisao: agora(), justificativa: null },
  })
}

export async function rejeitarSolicitacao(
  id: string,
  gestorNome: string,
  justificativa: string
): Promise<SolicitacaoDetalhe> {
  await aguardar()
  buscarPendente(id)
  // US002: a rejeição precisa de justificativa.
  if (!justificativa.trim()) throw new ErroSolicitacao('Informe a justificativa da rejeição.', 400)
  return atualizar(id, {
    status: 'Rejeitada',
    analise: { gestor_nome: gestorNome, data_decisao: agora(), justificativa: justificativa.trim() },
  })
}
