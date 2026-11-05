import { obterUsuario } from '@/lib/sessao'
import { temPapel } from '@/features/auth/perfis'
import type { PaginatedResponse } from '@/types'
import type {
  MotivoRecusa,
  ResultadoValidacaoVoucher,
  StatusVoucher,
  ValidarVoucherDto,
  VoucherDetalhe,
  VoucherDoCliente,
  VoucherGerado,
  VoucherHistorico,
  VoucherListaItem,
} from '../types'

// MOCK: o SQUAD-29-BACK ainda não expõe nenhum endpoint de Voucher — nenhuma branch tem
// controller de vouchers, só o modelo (Voucher, Voucher_Historico e o enum StatusVoucher da B23).
// As funções abaixo simulam o contrato esperado; ao integrar, trocar o corpo por chamadas via
// `api` (axios), mantendo as assinaturas:
//   listarVouchers → GET  /vouchers?status=...
//   obterVoucher   → GET  /vouchers/{id}
//   validarVoucher → POST /vouchers/validar
// O formato das respostas é uma suposição alinhada ao modelo da B23 e aos motivos do
// ValidadorRestricoes (B16) — revisar com o time de backend quando os endpoints existirem.

interface CampanhaDoVoucher {
  nome: string
  beneficio: string
  desconto: { tipo: 'percentual' | 'valor'; valor: number }
  /** RestricaoCampanha.ValorMinimo — null = sem mínimo. */
  valor_minimo: number | null
  /** Ids de canais.service.ts aceitos pela campanha — vazio = todos os canais. */
  canais: string[]
}

// Ids e nomes iguais aos de campanhas.service.ts, para a lista bater com a tela de campanhas.
const CAMPANHAS: Record<string, CampanhaDoVoucher> = {
  '1': {
    nome: 'Retenção de Clientes de Alto Valor',
    beneficio: '20% OFF',
    desconto: { tipo: 'percentual', valor: 20 },
    valor_minimo: 100,
    canais: ['1', '2', '3'],
  },
  '2': {
    nome: 'Promoção de Boas-vindas',
    beneficio: 'R$ 30 OFF',
    desconto: { tipo: 'valor', valor: 30 },
    valor_minimo: 150,
    canais: ['1', '2'],
  },
  '5': {
    nome: 'Dia das Mães',
    beneficio: 'R$ 50 OFF',
    desconto: { tipo: 'valor', valor: 50 },
    valor_minimo: 200,
    canais: [],
  },
  '6': {
    nome: 'Promoção de Aniversário',
    beneficio: '15% OFF',
    desconto: { tipo: 'percentual', valor: 15 },
    valor_minimo: null,
    canais: [],
  },
  '7': {
    nome: 'Cyber Monday',
    beneficio: 'R$ 80 OFF',
    desconto: { tipo: 'valor', valor: 80 },
    valor_minimo: 300,
    canais: ['1', '5'],
  },
}

// Mesmos clientes de clientes.service.ts (o checkout identifica o cliente por lá).
const CLIENTES: Record<string, { nome: string; cpf: string }> = {
  'cliente-1': { nome: 'João Silva', cpf: '11144477735' },
  'cliente-2': { nome: 'Ana Oliveira', cpf: '22255588846' },
  'cliente-3': { nome: 'Carla Souza', cpf: '33366699957' },
  'cliente-4': { nome: 'Marcos Pereira', cpf: '44477711107' },
}

interface VoucherMock {
  id: string
  codigo: string
  status: StatusVoucher
  campanha_id: string
  cliente_id: string
  data_geracao: string
  data_fim_validade: string | null
  data_utilizacao: string | null
  historico: VoucherHistorico[]
}

function evento(
  id: string,
  anterior: StatusVoucher | null,
  novo: StatusVoucher,
  data: string,
  extras: Partial<Pick<VoucherHistorico, 'origem' | 'usuario_nome' | 'observacao'>> = {}
): VoucherHistorico {
  return {
    id,
    status_anterior: anterior,
    status_novo: novo,
    data_evento: data,
    origem: extras.origem ?? 'Sistema',
    usuario_nome: extras.usuario_nome ?? null,
    observacao: extras.observacao ?? null,
  }
}

let vouchers: VoucherMock[] = [
  {
    id: '1',
    codigo: 'VCH-001',
    status: 'Disponivel',
    campanha_id: '1',
    cliente_id: 'cliente-1',
    data_geracao: '2026-10-02T13:15:00Z',
    data_fim_validade: '2026-12-31T23:59:59Z',
    data_utilizacao: null,
    historico: [evento('1-1', null, 'Disponivel', '2026-10-02T13:15:00Z')],
  },
  {
    id: '2',
    codigo: 'VCH-002',
    status: 'Disponivel',
    campanha_id: '2',
    cliente_id: 'cliente-2',
    data_geracao: '2026-10-05T17:40:00Z',
    data_fim_validade: '2026-11-30T23:59:59Z',
    data_utilizacao: null,
    historico: [evento('2-1', null, 'Disponivel', '2026-10-05T17:40:00Z')],
  },
  {
    id: '3',
    codigo: 'VCH-003',
    status: 'Utilizado',
    campanha_id: '1',
    cliente_id: 'cliente-3',
    data_geracao: '2026-10-03T12:00:00Z',
    data_fim_validade: '2026-12-31T23:59:59Z',
    data_utilizacao: '2026-10-14T19:42:00Z',
    historico: [
      evento('3-1', null, 'Disponivel', '2026-10-03T12:00:00Z'),
      evento('3-2', 'Disponivel', 'Utilizado', '2026-10-14T19:42:00Z', {
        origem: 'Venda',
        usuario_nome: 'Ricardo Lima',
        observacao: 'Usado na venda 7f3a91c2.',
      }),
    ],
  },
  {
    id: '4',
    codigo: 'VCH-004',
    status: 'Expirado',
    campanha_id: '5',
    cliente_id: 'cliente-4',
    data_geracao: '2026-05-05T11:00:00Z',
    data_fim_validade: '2026-05-12T23:59:59Z',
    data_utilizacao: null,
    historico: [
      evento('4-1', null, 'Disponivel', '2026-05-05T11:00:00Z'),
      evento('4-2', 'Disponivel', 'Expirado', '2026-05-13T03:00:00Z', {
        observacao: 'Prazo de validade encerrado.',
      }),
    ],
  },
  {
    id: '5',
    codigo: 'VCH-005',
    status: 'Cancelado',
    campanha_id: '6',
    cliente_id: 'cliente-1',
    data_geracao: '2026-09-15T14:20:00Z',
    data_fim_validade: '2026-09-22T23:59:59Z',
    data_utilizacao: null,
    historico: [
      evento('5-1', null, 'Disponivel', '2026-09-15T14:20:00Z'),
      evento('5-2', 'Disponivel', 'Cancelado', '2026-09-16T12:05:00Z', {
        origem: 'Administrador',
        usuario_nome: 'Bruna Costa',
        observacao: 'Voucher gerado em duplicidade.',
      }),
    ],
  },
  {
    id: '6',
    codigo: 'VCH-006',
    status: 'Disponivel',
    campanha_id: '7',
    cliente_id: 'cliente-2',
    data_geracao: '2026-10-28T15:30:00Z',
    data_fim_validade: '2026-12-02T23:59:59Z',
    data_utilizacao: null,
    historico: [evento('6-1', null, 'Disponivel', '2026-10-28T15:30:00Z')],
  },
  {
    id: '7',
    codigo: 'VCH-007',
    status: 'Utilizado',
    campanha_id: '1',
    cliente_id: 'cliente-4',
    data_geracao: '2026-10-08T10:10:00Z',
    data_fim_validade: '2026-12-31T23:59:59Z',
    data_utilizacao: '2026-10-21T20:05:00Z',
    historico: [
      evento('7-1', null, 'Disponivel', '2026-10-08T10:10:00Z'),
      evento('7-2', 'Disponivel', 'Utilizado', '2026-10-21T20:05:00Z', {
        origem: 'Venda',
        usuario_nome: 'Bruna Costa',
        observacao: 'Usado na venda 2b8e44d0.',
      }),
    ],
  },
  {
    id: '8',
    codigo: 'VCH-008',
    status: 'Expirado',
    campanha_id: '2',
    cliente_id: 'cliente-3',
    data_geracao: '2026-08-01T12:00:00Z',
    data_fim_validade: '2026-08-31T23:59:59Z',
    data_utilizacao: null,
    historico: [
      evento('8-1', null, 'Disponivel', '2026-08-01T12:00:00Z'),
      evento('8-2', 'Disponivel', 'Expirado', '2026-09-01T03:00:00Z', {
        observacao: 'Prazo de validade encerrado.',
      }),
    ],
  },
]

function aguardar(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * US009/US010: voucher disponível com a validade vencida é apresentado como Expirado, igual à regra
 * de validarVoucher, para as telas não divergirem. Na integração, esse status já virá da API.
 */
function statusAtual(voucher: VoucherMock): StatusVoucher {
  const vencido = voucher.data_fim_validade !== null && voucher.data_fim_validade < new Date().toISOString()
  return voucher.status === 'Disponivel' && vencido ? 'Expirado' : voucher.status
}

function paraLista(voucher: VoucherMock): VoucherListaItem {
  return {
    id: voucher.id,
    codigo: voucher.codigo,
    status: statusAtual(voucher),
    campanha: { id: voucher.campanha_id, nome: CAMPANHAS[voucher.campanha_id].nome },
    cliente: { id: voucher.cliente_id, ...CLIENTES[voucher.cliente_id] },
    data_geracao: voucher.data_geracao,
    data_fim_validade: voucher.data_fim_validade,
    data_utilizacao: voucher.data_utilizacao,
  }
}

// Simula o 403 da API: a consulta de vouchers e do histórico é só de Administrador e Gestor. A rota
// já barra o Cliente, mas a API não pode depender disso.
function exigirAcessoAosVouchers() {
  if (!temPapel(obterUsuario(), 'admin', 'gestor')) {
    throw new Error('Você não tem permissão para consultar vouchers.')
  }
}

/** Mais recentes primeiro. Sem `status`, devolve todos. */
export async function listarVouchers(status?: StatusVoucher): Promise<VoucherListaItem[]> {
  await aguardar()
  exigirAcessoAosVouchers()
  return vouchers
    .filter((voucher) => !status || statusAtual(voucher) === status)
    .sort((a, b) => Date.parse(b.data_geracao) - Date.parse(a.data_geracao))
    .map(paraLista)
}

/** Retorna `null` quando o voucher não existe (a tela mostra "não encontrado"). */
export async function obterVoucher(id: string): Promise<VoucherDetalhe | null> {
  await aguardar()
  exigirAcessoAosVouchers()
  const voucher = vouchers.find((v) => v.id === id)
  if (!voucher) return null
  return {
    ...paraLista(voucher),
    beneficio: CAMPANHAS[voucher.campanha_id].beneficio,
    historico: [...voucher.historico],
  }
}

// Limite de uso por cliente de cada campanha (F21). null = sem limite.
const LIMITE_POR_CLIENTE: Record<string, number | null> = { '1': 1, '2': 1, '5': 1, '6': 2, '7': null }

/**
 * Simula GET /clientes/{clienteId}/vouchers?status=...&page=...&pageSize=... (F21). Mais recentes
 * primeiro. A página pedida é ajustada à última que existe, porque a lista pode diminuir.
 */
export async function listarVouchersDoCliente(
  clienteId: string,
  { status, page, pageSize }: { status?: StatusVoucher; page: number; pageSize: number }
): Promise<PaginatedResponse<VoucherDoCliente>> {
  await aguardar()
  const doCliente = vouchers
    .filter((voucher) => voucher.cliente_id === clienteId && (!status || statusAtual(voucher) === status))
    .sort((a, b) => Date.parse(b.data_geracao) - Date.parse(a.data_geracao))

  const ultimaPagina = Math.max(1, Math.ceil(doCliente.length / pageSize))
  const pagina = Math.min(page, ultimaPagina)
  const inicio = (pagina - 1) * pageSize

  return {
    items: doCliente.slice(inicio, inicio + pageSize).map((voucher) => {
      const campanha = CAMPANHAS[voucher.campanha_id]
      return {
        id: voucher.id,
        codigo: voucher.codigo,
        status: statusAtual(voucher),
        campanha_nome: campanha.nome,
        beneficio: campanha.beneficio,
        data_fim_validade: voucher.data_fim_validade,
        restricoes: {
          valor_minimo: campanha.valor_minimo,
          limite_por_cliente: LIMITE_POR_CLIENTE[voucher.campanha_id] ?? null,
          canal_ids: campanha.canais,
          data_inicio_validade: voucher.data_geracao,
          data_fim_validade: voucher.data_fim_validade,
        },
      }
    }),
    total: doCliente.length,
    page: pagina,
    pageSize,
  }
}

function recusa(codigo: string, mensagem: string): ResultadoValidacaoVoucher {
  return { aprovado: false, motivos: [{ codigo, mensagem }] }
}

function calcularDesconto(campanha: CampanhaDoVoucher, valorCompra: number) {
  const bruto =
    campanha.desconto.tipo === 'percentual'
      ? (valorCompra * campanha.desconto.valor) / 100
      : campanha.desconto.valor
  return Math.round(Math.min(bruto, valorCompra) * 100) / 100
}

/**
 * Situação do voucher (não encontrado, já usado, cancelado, expirado, de outro cliente) recusa
 * na hora, com um motivo só. Já as restrições da campanha (valor mínimo e canal) podem falhar
 * juntas e voltam todas, como no ValidadorRestricoes do backend.
 */
export async function validarVoucher(dados: ValidarVoucherDto): Promise<ResultadoValidacaoVoucher> {
  await aguardar()
  const codigo = dados.codigo.trim().toUpperCase()
  const voucher = vouchers.find((v) => v.codigo === codigo)

  if (!voucher) return recusa('VOUCHER_NAO_ENCONTRADO', 'Voucher não encontrado.')
  if (voucher.status === 'Utilizado')
    return recusa('VOUCHER_JA_UTILIZADO', 'O voucher já foi utilizado.')
  if (voucher.status === 'Cancelado') return recusa('VOUCHER_CANCELADO', 'O voucher foi cancelado.')
  if (
    voucher.status === 'Expirado' ||
    (voucher.data_fim_validade !== null && voucher.data_fim_validade < new Date().toISOString())
  ) {
    return recusa('VOUCHER_EXPIRADO', 'O voucher está expirado.')
  }
  if (voucher.cliente_id !== dados.cliente_id) {
    return recusa('VOUCHER_DE_OUTRO_CLIENTE', 'O voucher pertence a outro cliente.')
  }

  const campanha = CAMPANHAS[voucher.campanha_id]
  const motivos: MotivoRecusa[] = []
  if (campanha.valor_minimo !== null && dados.valor_compra < campanha.valor_minimo) {
    motivos.push({
      codigo: 'VALOR_MINIMO_NAO_ATENDIDO',
      mensagem: 'O valor da compra é inferior ao valor mínimo exigido.',
    })
  }
  if (campanha.canais.length > 0 && !campanha.canais.includes(dados.canal_id)) {
    motivos.push({
      codigo: 'CANAL_NAO_PERMITIDO',
      mensagem: 'O canal informado não é permitido para esta campanha.',
    })
  }
  if (motivos.length > 0) return { aprovado: false, motivos }

  const desconto = calcularDesconto(campanha, dados.valor_compra)
  return {
    aprovado: true,
    voucher_id: voucher.id,
    codigo: voucher.codigo,
    campanha_nome: campanha.nome,
    beneficio: campanha.beneficio,
    desconto,
    valor_final: Math.round((dados.valor_compra - desconto) * 100) / 100,
  }
}

/**
 * Simula a geração de voucher por compra elegível (motor de regras do backend). Usado só pelo mock
 * de vendas.service.ts: o voucher entra na lista e já pode ser usado em outra compra.
 */
export function gerarVoucherDaCompra(
  cliente: { id: string; nome: string; cpf: string },
  campanhaId: string,
  validade: string
): VoucherGerado {
  // Cliente cadastrado na hora não está na lista fixa: sem isso, a tela de Vouchers quebraria.
  CLIENTES[cliente.id] = { nome: cliente.nome, cpf: cliente.cpf }
  const agora = new Date().toISOString()
  const numero = vouchers.length + 1
  const novo: VoucherMock = {
    id: String(numero),
    codigo: `VCH-${String(numero).padStart(3, '0')}`,
    status: 'Disponivel',
    campanha_id: campanhaId,
    cliente_id: cliente.id,
    data_geracao: agora,
    data_fim_validade: validade,
    data_utilizacao: null,
    historico: [evento(`${numero}-1`, null, 'Disponivel', agora)],
  }
  vouchers = [...vouchers, novo]
  return {
    id: novo.id,
    codigo: novo.codigo,
    status: novo.status,
    campanha_nome: CAMPANHAS[campanhaId].nome,
    beneficio: CAMPANHAS[campanhaId].beneficio,
    data_fim_validade: validade,
  }
}

/**
 * Simula o efeito da venda no backend: o voucher aceito passa para Utilizado e ganha um evento
 * no histórico. Usado só pelo mock de vendas.service.ts — na API real isso acontece no POST /vendas.
 */
export function marcarVoucherComoUtilizado(voucherId: string, vendaId: string) {
  const agora = new Date().toISOString()
  vouchers = vouchers.map((voucher) =>
    voucher.id !== voucherId
      ? voucher
      : {
          ...voucher,
          status: 'Utilizado',
          data_utilizacao: agora,
          historico: [
            ...voucher.historico,
            evento(
              `${voucher.id}-${voucher.historico.length + 1}`,
              voucher.status,
              'Utilizado',
              agora,
              {
                // Responsável é quem registrou a venda (na API, o usuário do token).
                origem: 'Venda',
                usuario_nome: obterUsuario()?.nome ?? null,
                observacao: `Usado na venda ${vendaId}.`,
              }
            ),
          ],
        }
  )
}
