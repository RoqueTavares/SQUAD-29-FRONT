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
      vouchers_gerados: 0,
      vouchers_utilizados: 0,
      vouchers_expirados: 0,
      clientes_contemplados: 0,
      })
    ).toBe(0)
  })

  it('usa o total de vouchers gerados como denominador', () => {
    expect(
      calcularTaxaUtilizacao({
      vouchers_gerados: 8,
      vouchers_utilizados: 3,
      vouchers_expirados: 2,
      clientes_contemplados: 3,
      })
    ).toBe(37.5)
  })

  it('retorna 100% quando todos os vouchers gerados foram utilizados', () => {
    expect(
      calcularTaxaUtilizacao({
      vouchers_gerados: 4,
      vouchers_utilizados: 4,
      vouchers_expirados: 0,
      clientes_contemplados: 4,
      })
    ).toBe(100)
  })

  it('mantém a consulta vinculada ao identificador da campanha', () => {
    expect(endpointDesempenhoCampanha('campanha A')).toBe('/campanhas/campanha%20A/desempenho')
    expect(endpointDesempenhoCampanha('campanha-1')).not.toBe(
      endpointDesempenhoCampanha('campanha-2')
    )
  })

  it('aceita indicadores consolidados válidos retornados pela API', () => {
    expect(
      validarDesempenhoCampanha({
      vouchers_gerados: 10,
      vouchers_utilizados: 4,
      vouchers_expirados: 2,
      clientes_contemplados: 7,
      })
    ).toEqual({
      vouchers_gerados: 10,
      vouchers_utilizados: 4,
      vouchers_expirados: 2,
      clientes_contemplados: 7,
    })
  })

  it('rejeita resposta incoerente da API', () => {
    expect(() =>
      validarDesempenhoCampanha({
        vouchers_gerados: 2,
        vouchers_utilizados: 3,
        vouchers_expirados: 0,
        clientes_contemplados: 2,
      })
    ).toThrow()
  })
})
