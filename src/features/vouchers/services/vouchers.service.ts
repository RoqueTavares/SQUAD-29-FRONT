import { obterUsuario } from '@/lib/sessao'
import { temPapel } from '@/features/auth/perfis'
import { obterCliente } from '@/features/clientes/services/clientes.service'
import { formatCurrency } from '@/lib/utils'
import type { PaginatedResponse } from '@/types'
import type {
  CampanhaOrigemVoucher,
  MotivoVoucher,
  RestricoesVoucher,
  ResultadoValidacaoVoucher,
  ValidarVoucherDto,
  VoucherDetalhe,
  VoucherDoCliente,
  VoucherGerado,
  VoucherHistoricoEntrada,
  VoucherListaItem,
  VoucherResumo,
} from '../types'

// MOCK: backend ainda não expõe o `VouchersController` (branch `feat/b28-b32` do
// SQUAD-29-BACK, ainda não mergeada em `developer`). Quando existir, trocar o corpo das
// funções de consulta por `api.get(...)`, mantendo as assinaturas. Este arquivo também concentra
// a simulação do "resgate" do voucher (`avaliarEResgatarVoucher`), já que o backend real não tem
// endpoint de resgate separado: o resgate acontece dentro do próprio `POST /transacoes`
// (ver `src/features/vendas/services/vendas.service.ts`).
//
// Códigos de teste fixos para viabilizar o checklist de QA (Q06 — US006), cada um simulando um
// motivo de rejeição diferente:
//   VCH-APROVADO        -> aceito (cliente-1, sem restrição de canal/valor/limite)
//   VCH-EXPIRADO        -> rejeitado: voucher expirado
//   VCH-JA-UTILIZADO    -> rejeitado: voucher já utilizado
//   VCH-OUTRO-CLIENTE   -> rejeitado: voucher pertence a outro cliente (cliente-2)
//   VCH-VALOR-MINIMO    -> rejeitado se o total da compra for menor que R$ 500,00
//   VCH-CANAL-INVALIDO  -> rejeitado se o canal escolhido não for "E-commerce" (id '1')
//   VCH-LIMITE-CLIENTE  -> rejeitado: cliente-1 já atingiu o limite de uso desta campanha
//   VCH-CANCELADO       -> rejeitado: voucher cancelado
// Qualquer código no formato antigo "VCH-000" (dígitos) que não esteja na lista acima é aceito
// direto, por compatibilidade com os exemplos já citados nas telas de Aprovação/Vouchers — mas
// não fica rastreado no "Meu histórico" (não é um voucher seedado). Qualquer outro código não
// reconhecido é tratado como "voucher não encontrado".

interface RegistroVoucherInterno {
  id: string
  codigo: string
  status: string
  cliente_id: string
  data_geracao: string
  data_validade: string | null
  data_utilizacao: string | null
  campanha: CampanhaOrigemVoucher
  restricoes: RestricoesVoucher | null
  usosRegistradosPorCliente: Record<string, number>
}

function aguardar(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function gerarId() {
  return Math.random().toString(36).slice(2, 10)
}

const CAMPANHA_PADRAO: CampanhaOrigemVoucher = {
  id: '1',
  nome: 'Retenção de Clientes de Alto Valor',
  descricao: '20% de desconto para clientes de alto valor.',
  data_inicio: '2026-10-01',
  data_fim: '2026-12-31',
  tipo_beneficio: 'Percentual',
  unidade_valor: 'Percentual',
  valor_beneficio: 10,
}

let vouchers: RegistroVoucherInterno[] = [
  {
    id: gerarId(),
    codigo: 'VCH-APROVADO',
    status: 'Disponível',
    cliente_id: 'cliente-1',
    data_geracao: '2026-10-05T10:00:00Z',
    data_validade: '2026-12-31T23:59:59Z',
    data_utilizacao: null,
    campanha: CAMPANHA_PADRAO,
    restricoes: { valor_minimo: null, limite_uso_cliente: null, data_inicio_validade: '2026-10-01', data_fim_validade: '2026-12-31', canal_ids: [] },
    usosRegistradosPorCliente: {},
  },
  {
    id: gerarId(),
    codigo: 'VCH-EXPIRADO',
    status: 'Expirado',
    cliente_id: 'cliente-1',
    data_geracao: '2026-01-05T10:00:00Z',
    data_validade: '2026-02-01T23:59:59Z',
    data_utilizacao: null,
    campanha: CAMPANHA_PADRAO,
    restricoes: { valor_minimo: null, limite_uso_cliente: null, data_inicio_validade: '2026-01-01', data_fim_validade: '2026-02-01', canal_ids: [] },
    usosRegistradosPorCliente: {},
  },
  {
    id: gerarId(),
    codigo: 'VCH-JA-UTILIZADO',
    status: 'Utilizado',
    cliente_id: 'cliente-1',
    data_geracao: '2026-09-01T10:00:00Z',
    data_validade: '2026-12-31T23:59:59Z',
    data_utilizacao: '2026-09-10T15:30:00Z',
    campanha: CAMPANHA_PADRAO,
    restricoes: { valor_minimo: null, limite_uso_cliente: null, data_inicio_validade: '2026-09-01', data_fim_validade: '2026-12-31', canal_ids: [] },
    usosRegistradosPorCliente: {},
  },
  {
    id: gerarId(),
    codigo: 'VCH-OUTRO-CLIENTE',
    status: 'Disponível',
    cliente_id: 'cliente-2',
    data_geracao: '2026-10-05T10:00:00Z',
    data_validade: '2026-12-31T23:59:59Z',
    data_utilizacao: null,
    campanha: CAMPANHA_PADRAO,
    restricoes: { valor_minimo: null, limite_uso_cliente: null, data_inicio_validade: '2026-10-01', data_fim_validade: '2026-12-31', canal_ids: [] },
    usosRegistradosPorCliente: {},
  },
  {
    id: gerarId(),
    codigo: 'VCH-VALOR-MINIMO',
    status: 'Disponível',
    cliente_id: 'cliente-1',
    data_geracao: '2026-10-05T10:00:00Z',
    data_validade: '2026-12-31T23:59:59Z',
    data_utilizacao: null,
    campanha: CAMPANHA_PADRAO,
    restricoes: { valor_minimo: 500, limite_uso_cliente: null, data_inicio_validade: '2026-10-01', data_fim_validade: '2026-12-31', canal_ids: [] },
    usosRegistradosPorCliente: {},
  },
  {
    id: gerarId(),
    codigo: 'VCH-CANAL-INVALIDO',
    status: 'Disponível',
    cliente_id: 'cliente-1',
    data_geracao: '2026-10-05T10:00:00Z',
    data_validade: '2026-12-31T23:59:59Z',
    data_utilizacao: null,
    campanha: CAMPANHA_PADRAO,
    // '1' = canal "E-commerce" (ver src/features/canais/services/canais.service.ts) — só esse canal é aceito.
    restricoes: { valor_minimo: null, limite_uso_cliente: null, data_inicio_validade: '2026-10-01', data_fim_validade: '2026-12-31', canal_ids: ['1'] },
    usosRegistradosPorCliente: {},
  },
  {
    id: gerarId(),
    codigo: 'VCH-LIMITE-CLIENTE',
    status: 'Disponível',
    cliente_id: 'cliente-1',
    data_geracao: '2026-10-05T10:00:00Z',
    data_validade: '2026-12-31T23:59:59Z',
    data_utilizacao: null,
    campanha: CAMPANHA_PADRAO,
    restricoes: { valor_minimo: null, limite_uso_cliente: 1, data_inicio_validade: '2026-10-01', data_fim_validade: '2026-12-31', canal_ids: [] },
    // cliente-1 já usou 1 voucher desta campanha antes — já está no limite.
    usosRegistradosPorCliente: { 'cliente-1': 1 },
  },
  {
    id: gerarId(),
    codigo: 'VCH-CANCELADO',
    status: 'Cancelado',
    cliente_id: 'cliente-1',
    data_geracao: '2026-10-05T10:00:00Z',
    data_validade: '2026-12-31T23:59:59Z',
    data_utilizacao: null,
    campanha: CAMPANHA_PADRAO,
    restricoes: { valor_minimo: null, limite_uso_cliente: null, data_inicio_validade: '2026-10-01', data_fim_validade: '2026-12-31', canal_ids: [] },
    usosRegistradosPorCliente: {},
  },
]

function entradaHistorico(
  codigo: string,
  anterior: string | null,
  novo: string,
  data: string,
  responsavel: string | null,
  observacao: string | null
): VoucherHistoricoEntrada {
  return {
    id: gerarId(),
    voucher_codigo: codigo,
    status_anterior: anterior,
    status_novo: novo,
    data_alteracao: data,
    responsavel,
    observacao,
  }
}

// Linha do tempo do seed: todo voucher nasce Disponível; os que já mudaram ganham a segunda entrada.
const MUDANCA_DO_SEED: Record<string, (v: RegistroVoucherInterno) => [string, string | null, string]> = {
  Utilizado: (v) => [v.data_utilizacao ?? v.data_geracao, 'Bruna Costa', 'Resgatado em uma compra.'],
  Expirado: (v) => [v.data_validade ?? v.data_geracao, null, 'Prazo de validade encerrado.'],
  Cancelado: (v) => [
    new Date(Date.parse(v.data_geracao) + 86_400_000).toISOString(),
    'Bruna Costa',
    'Cancelado pelo administrador.',
  ],
}

let historico: VoucherHistoricoEntrada[] = vouchers.flatMap((v) => {
  const geracao = entradaHistorico(v.codigo, null, 'Disponível', v.data_geracao, null, 'Voucher gerado.')
  const mudanca = MUDANCA_DO_SEED[v.status]
  if (!mudanca) return [geracao]
  const [data, responsavel, observacao] = mudanca(v)
  return [geracao, entradaHistorico(v.codigo, 'Disponível', v.status, data, responsavel, observacao)]
})

function registrarMudanca(registro: RegistroVoucherInterno, novo: string, observacao: string) {
  const agora = new Date().toISOString()
  // Responsável é quem está logado (na API, o usuário do token).
  historico = [
    ...historico,
    entradaHistorico(registro.codigo, registro.status, novo, agora, obterUsuario()?.nome ?? null, observacao),
  ]
  registro.status = novo
  return agora
}

/**
 * US009/US010: voucher disponível com a validade vencida é tratado como Expirado nas listas e no
 * resgate, para as telas não divergirem da validação. Na integração, esse status já virá da API.
 */
function statusAtual(v: RegistroVoucherInterno): string {
  const vencido = v.data_validade !== null && v.data_validade < new Date().toISOString()
  return v.status === 'Disponível' && vencido ? 'Expirado' : v.status
}

function paraResumo(v: RegistroVoucherInterno): VoucherResumo {
  return {
    id: v.id,
    codigo: v.codigo,
    status: statusAtual(v),
    campanha_id: v.campanha.id,
    campanha_nome: v.campanha.nome,
    data_geracao: v.data_geracao,
    data_validade: v.data_validade,
    data_utilizacao: v.data_utilizacao,
  }
}

function paraDetalhe(v: RegistroVoucherInterno): VoucherDetalhe {
  return {
    id: v.id,
    codigo: v.codigo,
    status: statusAtual(v),
    cliente_id: v.cliente_id,
    data_geracao: v.data_geracao,
    data_validade: v.data_validade,
    data_utilizacao: v.data_utilizacao,
    campanha: v.campanha,
    restricoes: v.restricoes,
  }
}

/**
 * F24: lista geral para o Administrador/Gestor, filtrada por status e mais recentes primeiro. A API
 * real ainda não tem essa rota (só a lista por cliente abaixo); o nome do cliente vem de
 * `GET /clientes/{id}`.
 */
export async function listarVouchers(status?: string): Promise<VoucherListaItem[]> {
  await aguardar()
  // Simula o 403 da API: a consulta geral é só de Administrador e Gestor.
  if (!temPapel(obterUsuario(), 'admin', 'gestor')) {
    throw new Error('Você não tem permissão para consultar vouchers.')
  }
  const filtrados = vouchers
    .filter((v) => !status || statusAtual(v) === status)
    .sort((a, b) => Date.parse(b.data_geracao) - Date.parse(a.data_geracao))
  return Promise.all(
    filtrados.map(async (v) => {
      const cliente = await obterCliente(v.cliente_id)
      return {
        ...paraResumo(v),
        cliente: { id: v.cliente_id, nome: cliente?.nome ?? 'Cliente não encontrado', cpf: cliente?.cpf ?? '' },
      }
    })
  )
}

/** `GET /clientes/{clienteId}/vouchers?status=` — lista paginada (aqui, sem paginação real: lista completa). */
export async function listarVouchersPorCliente(clienteId: string, status?: string): Promise<VoucherResumo[]> {
  await aguardar()
  return vouchers
    .filter((v) => v.cliente_id === clienteId)
    .filter((v) => !status || statusAtual(v) === status)
    .map(paraResumo)
}

/** `GET /vouchers/{codigo}`. Retorna `null` quando o código não existe (tela mostra "não encontrado"). */
export async function obterVoucherPorCodigo(codigo: string): Promise<VoucherDetalhe | null> {
  await aguardar()
  const encontrado = vouchers.find((v) => v.codigo.toLowerCase() === codigo.trim().toLowerCase())
  return encontrado ? paraDetalhe(encontrado) : null
}

/** Histórico de status do voucher (Q06: "Histórico registra a mudança"). */
export async function listarHistoricoVoucher(codigo: string): Promise<VoucherHistoricoEntrada[]> {
  await aguardar()
  return historico.filter((h) => h.voucher_codigo.toLowerCase() === codigo.trim().toLowerCase())
}

export interface AvaliarVoucherInput {
  codigo: string
  clienteId: string
  canalId: string
  valorTotal: number
}

export interface ResultadoAvaliacaoVoucher {
  codigo: string
  aceito: boolean
  motivos: MotivoVoucher[]
  /** Valor do desconto já calculado em R$ (0 quando rejeitado). */
  desconto: number
}

const PADRAO_VCH_NUMERICO = /^VCH-\d+$/i

function calcularDesconto(campanha: CampanhaOrigemVoucher, valorTotal: number): number {
  if (campanha.unidade_valor === 'Percentual' && campanha.valor_beneficio) {
    return Number(((valorTotal * campanha.valor_beneficio) / 100).toFixed(2))
  }
  if (campanha.unidade_valor === 'Valor fixo' && campanha.valor_beneficio) {
    return Math.min(campanha.valor_beneficio, valorTotal)
  }
  return 0
}

/**
 * As mesmas checagens servem ao "Aplicar" do checkout (`validarVoucher`, sem resgatar) e à compra
 * (`avaliarEResgatarVoucher`, que resgata). Não altera nada.
 */
function verificarVoucher({ codigo, clienteId, canalId, valorTotal }: AvaliarVoucherInput) {
  const codigoNormalizado = codigo.trim()
  const registro = vouchers.find((v) => v.codigo.toLowerCase() === codigoNormalizado.toLowerCase())

  if (!registro) {
    if (PADRAO_VCH_NUMERICO.test(codigoNormalizado)) {
      // Compatibilidade com os exemplos antigos ("VCH-001" etc.) usados nas telas de Aprovação —
      // aceito direto, com um desconto padrão de 10%, mas sem rastreio de status/histórico.
      return {
        registro,
        codigo: codigoNormalizado,
        motivos: [] as MotivoVoucher[],
        desconto: Number((valorTotal * 0.1).toFixed(2)),
      }
    }
    return {
      registro,
      codigo: codigoNormalizado,
      motivos: [{ codigo: 'VOUCHER_NAO_ENCONTRADO', mensagem: 'Voucher não encontrado.' }],
      desconto: 0,
    }
  }

  const motivos: MotivoVoucher[] = []

  const status = statusAtual(registro)
  if (status === 'Utilizado') {
    motivos.push({ codigo: 'VOUCHER_JA_UTILIZADO', mensagem: 'Voucher já foi utilizado.' })
  }
  if (status === 'Expirado') {
    motivos.push({ codigo: 'VOUCHER_EXPIRADO', mensagem: 'Voucher expirado.' })
  }
  if (status === 'Cancelado') {
    motivos.push({ codigo: 'VOUCHER_CANCELADO', mensagem: 'Voucher cancelado.' })
  }
  if (registro.cliente_id !== clienteId) {
    motivos.push({ codigo: 'VOUCHER_CLIENTE_DIVERGENTE', mensagem: 'Voucher pertence a outro cliente.' })
  }
  if (registro.restricoes?.valor_minimo && valorTotal < registro.restricoes.valor_minimo) {
    motivos.push({
      codigo: 'VALOR_ABAIXO_MINIMO',
      mensagem: `Valor da compra abaixo do mínimo exigido (${registro.restricoes.valor_minimo.toFixed(2)}).`,
    })
  }
  if (
    registro.restricoes?.canal_ids &&
    registro.restricoes.canal_ids.length > 0 &&
    !registro.restricoes.canal_ids.includes(canalId)
  ) {
    motivos.push({ codigo: 'CANAL_NAO_PERMITIDO', mensagem: 'Canal não permitido para este voucher.' })
  }
  if (
    registro.restricoes?.limite_uso_cliente != null &&
    (registro.usosRegistradosPorCliente[clienteId] ?? 0) >= registro.restricoes.limite_uso_cliente
  ) {
    motivos.push({ codigo: 'LIMITE_CLIENTE_EXCEDIDO', mensagem: 'Cliente já atingiu o limite de uso desta campanha.' })
  }

  const desconto = motivos.length > 0 ? 0 : calcularDesconto(registro.campanha, valorTotal)
  return { registro, codigo: registro.codigo, motivos, desconto }
}

/**
 * Simula o resgate do voucher dentro da compra (não há endpoint de resgate separado no
 * contrato real — ver `TransacoesController.Registrar`, que "valida, resgata e aplica o
 * desconto" num único passo). Função SÍNCRONA de propósito: a checagem e a marcação do voucher
 * como "Utilizado" precisam acontecer atomicamente (sem `await` no meio) para que, se duas
 * compras citarem o mesmo código "ao mesmo tempo", a segunda sempre veja o status já alterado
 * pela primeira — simulando o 409 de resgate concorrente do Q06 ao nível do resultado (aceito:
 * false, motivo "já utilizado"), mesmo que aqui não exista um código de status HTTP real.
 */
function avaliarEResgatarVoucher(input: AvaliarVoucherInput): ResultadoAvaliacaoVoucher {
  const { registro, codigo, motivos, desconto } = verificarVoucher(input)

  if (motivos.length > 0) {
    return { codigo, aceito: false, motivos, desconto: 0 }
  }

  if (registro) {
    registro.data_utilizacao = registrarMudanca(registro, 'Utilizado', 'Resgatado em uma compra.')
    registro.usosRegistradosPorCliente[input.clienteId] =
      (registro.usosRegistradosPorCliente[input.clienteId] ?? 0) + 1
    vouchers = vouchers.map((v) => (v.id === registro.id ? registro : v))
  }

  return { codigo, aceito: true, motivos: [], desconto }
}

export { avaliarEResgatarVoucher }

/** `POST /vouchers/validar` (B27): o "Aplicar" do checkout. Valida e calcula o desconto sem resgatar. */
export async function validarVoucher(dados: ValidarVoucherDto): Promise<ResultadoValidacaoVoucher> {
  await aguardar()
  const { registro, codigo, motivos, desconto } = verificarVoucher({
    codigo: dados.codigo,
    clienteId: dados.cliente_id,
    canalId: dados.canal_id,
    valorTotal: dados.valor_total,
  })
  const aprovado = motivos.length === 0
  return {
    aprovado,
    codigo,
    valor_total: dados.valor_total,
    desconto,
    valor_final: Number((dados.valor_total - desconto).toFixed(2)),
    motivos,
    beneficio:
      aprovado && registro
        ? { unidade_valor: registro.campanha.unidade_valor, valor_beneficio: registro.campanha.valor_beneficio }
        : null,
  }
}

export interface VoucherCancelavel {
  id: string
  codigo: string
  status: string
}

export class ErroVoucher extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message)
    this.name = 'ErroVoucher'
  }
}

/** MOCK: o fluxo de vouchers ainda não está integrado ao backend. */
export async function cancelarVoucher(voucher: VoucherCancelavel): Promise<VoucherCancelavel> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  // Confere o status atual (não o que a tela tinha): pode ter sido usado depois de carregar a tela.
  const registro = vouchers.find((v) => v.codigo === voucher.codigo)
  if ((registro?.status ?? voucher.status) !== 'Disponível') {
    throw new ErroVoucher('O voucher não está mais disponível para cancelamento.', 409)
  }
  if (registro) registrarMudanca(registro, 'Cancelado', 'Cancelado pelo administrador.')
  return { ...voucher, status: 'Cancelado' }
}

/** Texto do benefício da campanha para os cartões, ex.: "20% OFF" ou "R$ 30,00 OFF". */
function textoBeneficio(campanha: CampanhaOrigemVoucher): string {
  if (campanha.valor_beneficio == null) return campanha.tipo_beneficio
  return campanha.unidade_valor === 'Percentual'
    ? `${campanha.valor_beneficio}% OFF`
    : `${formatCurrency(campanha.valor_beneficio)} OFF`
}

/**
 * F21: GET /clientes/{clienteId}/vouchers?status=...&page=...&pageSize=... com benefício e
 * restrições para os cartões de "Meus Vouchers". Mais recentes primeiro. A página pedida é
 * ajustada à última que existe, porque a lista pode diminuir.
 */
export async function listarVouchersDoCliente(
  clienteId: string,
  { status, page, pageSize }: { status?: string; page: number; pageSize: number }
): Promise<PaginatedResponse<VoucherDoCliente>> {
  await aguardar()
  const doCliente = vouchers
    .filter((v) => v.cliente_id === clienteId && (!status || statusAtual(v) === status))
    .sort((a, b) => Date.parse(b.data_geracao) - Date.parse(a.data_geracao))

  const ultimaPagina = Math.max(1, Math.ceil(doCliente.length / pageSize))
  const pagina = Math.min(page, ultimaPagina)
  const inicio = (pagina - 1) * pageSize

  return {
    items: doCliente.slice(inicio, inicio + pageSize).map((v) => ({
      ...paraResumo(v),
      beneficio: textoBeneficio(v.campanha),
      restricoes: v.restricoes,
    })),
    total: doCliente.length,
    page: pagina,
    pageSize,
  }
}

/**
 * F20: simula a geração de voucher por compra elegível (motor de regras do backend). Usado só pelo
 * mock de vendas.service.ts: o voucher entra na lista, ganha histórico e já pode ser usado em
 * outra compra. Herda a campanha de origem de um voucher já existente dela, se houver.
 */
export function gerarVoucherDaCompra(clienteId: string, campanhaId: string, validade: string): VoucherGerado {
  const agora = new Date().toISOString()
  const campanha = vouchers.find((v) => v.campanha.id === campanhaId)?.campanha ?? CAMPANHA_PADRAO
  const registro: RegistroVoucherInterno = {
    id: gerarId(),
    codigo: `VCH-${gerarId().slice(0, 6).toUpperCase()}`,
    status: 'Disponível',
    cliente_id: clienteId,
    data_geracao: agora,
    data_validade: validade,
    data_utilizacao: null,
    campanha,
    restricoes: {
      valor_minimo: null,
      limite_uso_cliente: null,
      data_inicio_validade: agora.slice(0, 10),
      data_fim_validade: validade.slice(0, 10),
      canal_ids: [],
    },
    usosRegistradosPorCliente: {},
  }
  vouchers = [...vouchers, registro]
  historico = [...historico, entradaHistorico(registro.codigo, null, 'Disponível', agora, null, 'Voucher gerado por uma compra.')]
  return {
    id: registro.id,
    codigo: registro.codigo,
    status: registro.status,
    campanha_nome: campanha.nome,
    beneficio: textoBeneficio(campanha),
    data_validade: validade,
  }
}
