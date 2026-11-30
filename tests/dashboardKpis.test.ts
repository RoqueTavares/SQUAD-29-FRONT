import { describe, expect, it } from 'vitest'
import type { DesempenhoResumo } from '../src/features/campanhas/types.ts'
import { calcularKpis, formatarKpi, periodoAnterior, variacao } from '../src/features/dashboard/kpis.ts'
import { montarCsvDesempenho, nomeArquivoDesempenho } from '../src/features/dashboard/exportacao.ts'
import { BOM_UTF8, gerarCsv } from '../src/lib/csv.ts'

const resumo: DesempenhoResumo = {
  de: null,
  ate: null,
  totalCampanhas: 2,
  gerados: 100,
  porStatus: { disponivel: 40, utilizado: 30, expirado: 20, cancelado: 10 },
  clientesContemplados: 50,
  taxaUtilizacao: 0.3,
  descontoTotal: 600,
  topCampanhas: [],
  porCampanha: [
    {
      campanhaId: '1',
      nome: 'Verão; "Premium"',
      status: 'Ativa',
      gerados: 60,
      utilizados: 25,
      expirados: 10,
      cancelados: 5,
      clientesContemplados: 30,
      taxaUtilizacao: 25 / 60,
      descontoTotal: 500,
    },
    {
      campanhaId: '2',
      nome: 'Inverno',
      status: 'Encerrada',
      gerados: 40,
      utilizados: 0,
      expirados: 10,
      cancelados: 5,
      clientesContemplados: 20,
      taxaUtilizacao: 0,
      descontoTotal: 100,
    },
  ],
}

const porId = (kpis: ReturnType<typeof calcularKpis>, id: string) => {
  const kpi = kpis.find((k) => k.id === id)
  if (!kpi) throw new Error(`KPI ${id} não encontrado`)
  return kpi
}

describe('KPIs do painel', () => {
  it('calcula taxas sobre gerados e o ticket médio sobre utilizados', () => {
    const kpis = calcularKpis(resumo)
    expect(porId(kpis, 'taxaExpiracao').bruto).toBeCloseTo(0.2)
    expect(porId(kpis, 'descontoMedio').bruto).toBeCloseTo(20)
    expect(porId(kpis, 'vouchersPorCliente').bruto).toBeCloseTo(2)
    expect(porId(kpis, 'emAberto').bruto).toBe(40)
  })

  it('identifica a campanha líder e campanhas sem resgate', () => {
    const kpis = calcularKpis(resumo)
    expect(porId(kpis, 'concentracao').bruto).toBeCloseTo(500 / 600)
    expect(porId(kpis, 'semResgate').bruto).toBe(1)
  })

  it('devolve null em vez de dividir por zero quando não há vouchers', () => {
    const vazio: DesempenhoResumo = {
      ...resumo,
      gerados: 0,
      clientesContemplados: 0,
      descontoTotal: 0,
      porStatus: { disponivel: 0, utilizado: 0, expirado: 0, cancelado: 0 },
      porCampanha: [],
    }
    const kpis = calcularKpis(vazio)
    expect(porId(kpis, 'taxaExpiracao').bruto).toBeNull()
    expect(porId(kpis, 'descontoMedio').bruto).toBeNull()
    expect(porId(kpis, 'concentracao').bruto).toBeNull()
    expect(formatarKpi(porId(kpis, 'taxaExpiracao'))).toBe('—')
  })
})

describe('variação entre períodos', () => {
  it('mede taxas em pontos percentuais e a favorabilidade pelo sentido do KPI', () => {
    const atual = porId(calcularKpis(resumo), 'taxaExpiracao')
    const anterior = porId(calcularKpis({ ...resumo, porStatus: { ...resumo.porStatus, expirado: 30 } }), 'taxaExpiracao')
    const v = variacao(atual, anterior)
    expect(v?.texto).toBe('-10,0 p.p.')
    expect(v?.favoravel).toBe(true)
  })

  it('usa percentual para valores e não julga KPIs sem sentido universal', () => {
    const atual = porId(calcularKpis(resumo), 'descontoTotal')
    const anterior = porId(calcularKpis({ ...resumo, descontoTotal: 500 }), 'descontoTotal')
    const v = variacao(atual, anterior)
    expect(v?.texto).toBe('+20,0%')
    expect(v?.favoravel).toBeNull()
  })

  it('não compara quando não há base anterior', () => {
    const atual = porId(calcularKpis(resumo), 'descontoTotal')
    expect(variacao(atual, undefined)).toBeNull()
  })
})

describe('período anterior', () => {
  it('retorna intervalo de mesma duração imediatamente antes', () => {
    // 31 dias (1–31/mar) → 31 dias imediatamente antes: 29/jan a 28/fev
    expect(periodoAnterior('2026-03-01', '2026-03-31')).toEqual({ de: '2026-01-29', ate: '2026-02-28' })
  })

  it('funciona com um único dia', () => {
    expect(periodoAnterior('2026-05-10', '2026-05-10')).toEqual({ de: '2026-05-09', ate: '2026-05-09' })
  })
})

describe('exportação CSV', () => {
  it('gera cabeçalho, uma linha por campanha e total, com escape correto', () => {
    const csv = montarCsvDesempenho(resumo)
    const linhas = csv.slice(BOM_UTF8.length).trimEnd().split('\r\n')

    expect(csv.startsWith(BOM_UTF8)).toBe(true)
    expect(linhas[0]).toBe(
      'Campanha;Status;Gerados;Utilizados;Expirados;Cancelados;Clientes contemplados;Taxa de utilização (%);Desconto total (R$)'
    )
    expect(linhas[1]).toBe('"Verão; ""Premium""";Ativa;60;25;10;5;30;41,67;500')
    expect(linhas[2]).toBe('Inverno;Encerrada;40;0;10;5;20;0;100')
    expect(linhas[3]).toBe('Total;;100;30;20;10;50;30;600')
  })

  it('escapa aspas e separadores em gerarCsv', () => {
    expect(gerarCsv(['a'], [['x"y'], ['1;2']])).toBe(`${BOM_UTF8}a\r\n"x""y"\r\n"1;2"\r\n`)
  })

  it('nomeia o arquivo com o período', () => {
    expect(nomeArquivoDesempenho('2026-01-01', '2026-01-31')).toBe('desempenho-vouchers_2026-01-01_a_2026-01-31.csv')
    expect(nomeArquivoDesempenho(null, null)).toBe('desempenho-vouchers_todo-periodo.csv')
  })
})
