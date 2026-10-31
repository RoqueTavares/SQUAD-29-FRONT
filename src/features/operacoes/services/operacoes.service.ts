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

/** Requer GET /logs-operacoes no backend; erros e formatos inesperados são exibidos pela tela. */
export async function listarOperacoes(): Promise<OperacaoHistorico[]> {
  const { data } = await api.get<unknown>('/logs-operacoes')
  return validarOperacoes(data)
}
