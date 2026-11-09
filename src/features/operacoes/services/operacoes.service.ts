import { z } from 'zod'
import { api } from '@/lib/api'
import type { OperacaoHistorico } from '../types'

const operacaoSchema = z.object({
  id: z.string().min(1),
  data_operacao: z.string().refine((valor) => !Number.isNaN(Date.parse(valor)), {
    message: 'A data da operação deve ser válida.',
  }),
  operacao: z.string().min(1),
  entidade: z.string().min(1),
  entidade_id: z.string().nullable(),
  responsavel: z.string().nullable(),
})

const respostaOperacoesSchema = z.array(operacaoSchema)

export function validarOperacoes(dados: unknown): OperacaoHistorico[] {
  return respostaOperacoesSchema.parse(dados)
}

/** Formato de `GET /api/v1/logs` (LogOperacaoResponse). */
interface LogOperacaoApi {
  id: string
  operacao: string
  entidade: string
  entidadeId: string | null
  usuarioId: string | null
  dataOperacao: string
  detalhes: string | null
}

interface LogsPaginados {
  items: LogOperacaoApi[]
  total: number
  page: number
  pageSize: number
}

// A API devolve só o id do usuário responsável (sem o nome); a tela mostra o id abreviado.
export function paraOperacao(log: LogOperacaoApi): OperacaoHistorico {
  return {
    id: log.id,
    data_operacao: log.dataOperacao,
    operacao: log.operacao,
    entidade: log.entidade,
    entidade_id: log.entidadeId,
    responsavel: log.usuarioId ? `Usuário ${log.usuarioId.slice(0, 8)}` : null,
  }
}

const TAMANHO_PAGINA = 100
const MAX_PAGINAS = 20

/** Percorre as páginas de `GET /api/v1/logs` (mais recentes primeiro) até `MAX_PAGINAS`. */
export async function listarOperacoes(): Promise<OperacaoHistorico[]> {
  const logs: LogOperacaoApi[] = []
  for (let page = 1; page <= MAX_PAGINAS; page++) {
    const { data } = await api.get<LogsPaginados>('/api/v1/logs', {
      params: { page, pageSize: TAMANHO_PAGINA },
    })
    logs.push(...data.items)
    if (logs.length >= data.total || data.items.length === 0) break
  }
  return validarOperacoes(logs.map(paraOperacao))
}
