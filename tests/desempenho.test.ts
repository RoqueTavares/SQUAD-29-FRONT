import { describe, expect, it } from 'vitest'
import {
  calcularTaxaUtilizacao,
  endpointDesempenhoCampanha,
  validarDesempenhoCampanha,
} from '../src/features/campanhas/services/desempenho.ts'

describe('desempenho da campanha', () => {
  it('calcula taxa zero quando não há vouchers gerados', () => {
    expect(
      calcularTaxaUtilizacao({
      gerados: 0,
      utilizados: 0,
      expirados: 0,
      clientesContemplados: 0,
      })
    ).toBe(0)
  })

  it('usa o total de vouchers gerados como denominador', () => {
    expect(
      calcularTaxaUtilizacao({
      gerados: 8,
      utilizados: 3,
      expirados: 2,
      clientesContemplados: 3,
      })
    ).toBe(37.5)
  })

  it('retorna 100% quando todos os vouchers gerados foram utilizados', () => {
    expect(
      calcularTaxaUtilizacao({
      gerados: 4,
      utilizados: 4,
      expirados: 0,
      clientesContemplados: 4,
      })
    ).toBe(100)
  })

  it('mantém a consulta vinculada ao identificador da campanha', () => {
    expect(endpointDesempenhoCampanha('campanha A')).toBe('/api/v1/campanhas/campanha%20A/desempenho')
    expect(endpointDesempenhoCampanha('campanha-1')).not.toBe(
      endpointDesempenhoCampanha('campanha-2')
    )
  })

  it('aceita indicadores consolidados válidos retornados pela API', () => {
    expect(
      validarDesempenhoCampanha({
      gerados: 10,
      utilizados: 4,
      expirados: 2,
      clientesContemplados: 7,
      })
    ).toEqual({
      gerados: 10,
      utilizados: 4,
      expirados: 2,
      clientesContemplados: 7,
      taxaUtilizacao: 40,
    })
  })

  it('rejeita resposta incoerente da API', () => {
    expect(() =>
      validarDesempenhoCampanha({
        gerados: 2,
        utilizados: 3,
        expirados: 0,
        clientesContemplados: 2,
      })
    ).toThrow()
  })
})
