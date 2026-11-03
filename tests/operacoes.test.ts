import { describe, expect, it } from 'vitest'
import { filtrarEOrdenarOperacoes } from '../src/features/operacoes/services/filtrarOperacoes.ts'
import { validarOperacoes } from '../src/features/operacoes/services/operacoes.service.ts'
import type { OperacaoHistorico } from '../src/features/operacoes/types.ts'

const operacoes: OperacaoHistorico[] = [
  {
    id: '1',
    data_operacao: '2026-10-30T09:30:00Z',
    operacao: 'Criada',
    entidade: 'Campanha',
    entidade_id: 'cmp-1',
    responsavel: 'Ana',
  },
  {
    id: '2',
    data_operacao: '2026-10-31T12:15:00Z',
    operacao: 'Atualizada',
    entidade: 'Campanha',
    entidade_id: 'cmp-1',
    responsavel: 'Bruno',
  },
  {
    id: '3',
    data_operacao: '2026-10-31T08:00:00Z',
    operacao: 'Criada',
    entidade: 'Voucher',
    entidade_id: 'vch-1',
    responsavel: null,
  },
]

describe('histórico de operações', () => {
  it('ordena da operação mais recente para a mais antiga', () => {
    expect(filtrarEOrdenarOperacoes(operacoes, { entidade: '', tipo: '', dataInicio: '', dataFim: '' }).map(
      (item) => item.id
    )).toEqual(['2', '3', '1'])
  })

  it('combina filtros de entidade, tipo e período inclusivo', () => {
    expect(
      filtrarEOrdenarOperacoes(operacoes, {
        entidade: 'Campanha',
        tipo: 'Criada',
        dataInicio: '2026-10-30',
        dataFim: '2026-10-30',
      }).map((item) => item.id)
    ).toEqual(['1'])
  })

  it('valida o formato recebido da API e rejeita registros inválidos', () => {
    expect(validarOperacoes(operacoes)).toEqual(operacoes)
    expect(
      validarOperacoes([{ ...operacoes[0], data_operacao: '2026-10-30T09:30:00' }])
    ).toHaveLength(1)
    expect(() => validarOperacoes([{ ...operacoes[0], data_operacao: 'data inválida' }])).toThrow()
  })
})
