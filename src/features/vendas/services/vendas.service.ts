import { AxiosError, type AxiosResponse } from 'axios'
import { obterCampanha } from '@/features/campanhas/services/campanhas.service'
import { obterClientePorId } from '@/features/clientes/services/clientes.service'
import {
  gerarVoucherDaCompra,
  marcarVoucherComoUtilizado,
  validarVoucher,
} from '@/features/vouchers/services/vouchers.service'
import type { VoucherGerado } from '@/features/vouchers/types'
import type { RegistrarCompraDto, TransacaoCompra, VoucherDaCompra } from '../types'

// MOCK: quando a integração for feita, trocar o corpo de `registrarCompra` por
// `api.post<TransacaoCompra>('/transacoes', dados)`, mantendo a mesma assinatura.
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
  const id = gerarId()

  // O voucher já foi validado no checkout, mas a venda valida de novo: entre o "Aplicar" e o
  // "Finalizar" ele pode ter sido usado em outra compra. Se for rejeitado aqui, a compra é
  // registrada do mesmo jeito, pelo valor cheio, e o resultado traz os motivos (US003).
  let voucher: VoucherDaCompra | null = null
  let desconto = 0
  if (dados.voucher_codigo) {
    const resultado = await validarVoucher({
      codigo: dados.voucher_codigo,
      cliente_id: dados.cliente_id,
      loja_id: dados.loja_id,
      canal_id: dados.canal_id,
      valor_compra: valorTotal,
    })
    if (resultado.aprovado) {
      voucher = { codigo: resultado.codigo, aceito: true, motivos: [] }
      desconto = resultado.desconto
      marcarVoucherComoUtilizado(resultado.voucher_id, id)
    } else {
      voucher = { codigo: dados.voucher_codigo, aceito: false, motivos: resultado.motivos }
    }
  }

  const vouchersGerados: VoucherGerado[] = []
  if (valorTotal >= VALOR_PARA_GERAR_VOUCHER) {
    const [cliente, campanha] = await Promise.all([
      obterClientePorId(dados.cliente_id),
      obterCampanha(CAMPANHA_DO_VOUCHER_GERADO),
    ])
    // US007: só campanha ativa gera voucher, e ele herda a validade da campanha.
    if (cliente && campanha?.status === 'Ativa') {
      vouchersGerados.push(
        gerarVoucherDaCompra(cliente, campanha.id, `${campanha.data_fim}T23:59:59Z`)
      )
    }
  }

  const nova: TransacaoCompra = {
    id,
    cliente_id: dados.cliente_id,
    loja_id: dados.loja_id,
    canal_id: dados.canal_id,
    voucher,
    valor_total: valorTotal,
    desconto,
    valor_final: arredondar(valorTotal - desconto),
    data_transacao: new Date().toISOString(),
    itens: dados.itens,
    vouchers_gerados: vouchersGerados,
  }

  transacoes = [...transacoes, nova]
  return nova
}
