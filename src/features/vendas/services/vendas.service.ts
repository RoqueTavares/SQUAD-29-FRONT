import { AxiosError, type AxiosResponse } from 'axios'
import { obterCampanha } from '@/features/campanhas/services/campanhas.service'
import { obterCliente } from '@/features/clientes/services/clientes.service'
import { avaliarEResgatarVoucher, gerarVoucherDaCompra } from '@/features/vouchers/services/vouchers.service'
import type { VoucherGerado } from '@/features/vouchers/types'
import type { RegistrarCompraDto, TransacaoCompra } from '../types'

// MOCK: backend ainda não expõe o `TransacoesController` real (branch `feat/b28-b32` do
// SQUAD-29-BACK, ainda não mergeada em `developer`). Quando existir, trocar o corpo desta
// função por `api.post<TransacaoCompra>('/transacoes', dados)`, mantendo a mesma assinatura.
// Contrato real: `POST /api/v1/transacoes` SEMPRE responde 201 (mesmo com voucher rejeitado —
// a rejeição vem dentro de `Voucher.Motivos`, não como erro HTTP). O resgate do voucher é
// resolvido por `avaliarEResgatarVoucher` (ver src/features/vouchers/services/vouchers.service.ts
// — é lá que ficam os códigos de teste simulando cada motivo de rejeição do Q06).
//
// Dois pontos do checklist Q05 (US003) NÃO são simuláveis aqui porque ainda não existe nenhuma
// branch de backend que os defina: idempotência por "venda_id" (não existe esse campo em
// `RegistrarTransacaoRequest`, em nenhuma branch) e autenticação por chave de API (a branch
// `feat/b25-api-key-vendas` é independente da `feat/b28-b32` — nenhuma delas chegou a mergear a
// outra, então o `TransacoesController` real hoje exige papel Administrador/Gestor via JWT, não
// chave de API). Ambos seguem como pendência de backend, não de frontend.
let transacoes: TransacaoCompra[] = []

// Regra só do mock, para a tela de resultado poder mostrar um voucher novo: no sistema real, quem
// decide é o motor de regras das campanhas ativas.
const VALOR_PARA_GERAR_VOUCHER = 300
const CAMPANHA_DO_VOUCHER_GERADO = '1'
const QUANTIDADE_MAXIMA_POR_ITEM = 999

function aguardar(ms = 500) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function gerarId() {
  return Math.random().toString(36).slice(2, 10)
}

function arredondar(valor: number) {
  return Math.round(valor * 100) / 100
}

// Simula os erros que a API devolve, para a tela tratar igual ao que virá na integração.
function exigirConexao() {
  if (!navigator.onLine) {
    throw new AxiosError('Network Error', AxiosError.ERR_NETWORK)
  }
}

function validarPedido(dados: RegistrarCompraDto) {
  const indice = dados.itens.findIndex((item) => item.quantidade > QUANTIDADE_MAXIMA_POR_ITEM)
  if (indice === -1) return
  throw new AxiosError('Request failed with status code 400', AxiosError.ERR_BAD_REQUEST, undefined, undefined, {
    status: 400,
    data: {
      erros: [
        {
          campo: `itens[${indice}].quantidade`,
          codigo: 'QUANTIDADE_INVALIDA',
          mensagem: `A quantidade de cada item não pode passar de ${QUANTIDADE_MAXIMA_POR_ITEM}.`,
        },
      ],
    },
  } as AxiosResponse)
}

export async function registrarCompra(dados: RegistrarCompraDto): Promise<TransacaoCompra> {
  await aguardar()
  exigirConexao()
  validarPedido(dados)

  const valorTotal = arredondar(
    dados.itens.reduce((total, item) => total + item.quantidade * item.valor_unitario, 0)
  )

  const codigoVoucher = dados.voucher_codigo?.trim() || null
  const resultadoVoucher = codigoVoucher
    ? avaliarEResgatarVoucher({
        codigo: codigoVoucher,
        clienteId: dados.cliente_id,
        canalId: dados.canal_id,
        valorTotal,
      })
    : null

  const desconto = resultadoVoucher?.desconto ?? 0

  const vouchersGerados: VoucherGerado[] = []
  if (valorTotal >= VALOR_PARA_GERAR_VOUCHER) {
    const [cliente, campanha] = await Promise.all([
      obterCliente(dados.cliente_id),
      obterCampanha(CAMPANHA_DO_VOUCHER_GERADO),
    ])
    // US007: só campanha ativa gera voucher, e ele herda a validade da campanha.
    if (cliente && campanha?.status === 'Ativa') {
      vouchersGerados.push(gerarVoucherDaCompra(cliente.id, campanha.id, `${campanha.data_fim}T23:59:59Z`))
    }
  }

  const nova: TransacaoCompra = {
    id: gerarId(),
    cliente_id: dados.cliente_id,
    loja_id: dados.loja_id,
    canal_id: dados.canal_id,
    data_compra: new Date().toISOString(),
    status: 'Concluída',
    valor_total: valorTotal,
    desconto,
    valor_final: arredondar(valorTotal - desconto),
    voucher: resultadoVoucher
      ? { codigo: resultadoVoucher.codigo, aceito: resultadoVoucher.aceito, motivos: resultadoVoucher.motivos }
      : null,
    itens: dados.itens,
    vouchers_gerados: vouchersGerados,
  }

  // As três situações do Q05 ("com voucher válido, com voucher inválido e sem voucher") ficam
  // gravadas igual — a compra nunca é rejeitada por causa do voucher, só o campo `voucher` muda.
  transacoes = [...transacoes, nova]
  return nova
}
