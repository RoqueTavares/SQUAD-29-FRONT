import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import HistoricoOperacoesPage from '../src/features/operacoes/pages/HistoricoOperacoesPage.tsx'
import { filtrarEOrdenarOperacoes } from '../src/features/operacoes/services/filtrarOperacoes.ts'
import { menuDoUsuario } from '../src/components/layout/navegacao.ts'
import { exigirPermissao } from '../src/router/guards.ts'
import { PERMISSOES } from '../src/features/auth/perfis.ts'
import type { OperacaoHistorico } from '../src/features/operacoes/types.ts'
import type { PapelUsuario, Usuario } from '../src/types/index.ts'

// Q10 — Referente a US011 (histórico de operações). Os horários esperados são de Brasília.
beforeAll(() => {
  process.env.TZ = 'America/Sao_Paulo'
})

function operacao(
  id: string,
  data: string,
  extras: Partial<OperacaoHistorico> = {}
): OperacaoHistorico {
  return {
    id,
    data_operacao: data,
    operacao: 'Campanha aprovada',
    entidade: 'Campanha',
    entidade_id: `cmp-${id}`,
    responsavel: 'Ana Gestora',
    ...extras,
  }
}

// Renderiza a tela com a resposta de GET /logs-operacoes já em cache (sem chamar a API).
function renderizar(operacoes: OperacaoHistorico[]) {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  client.setQueryData(['logs-operacoes'], operacoes)
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <HistoricoOperacoesPage />
    </QueryClientProvider>
  )
}

function linhas(html: string) {
  return [...html.matchAll(/<tr class="transition-colors[^>]*>(.*?)<\/tr>/g)].map((linha) =>
    [...linha[1].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((celula) =>
      celula[1].replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'")
    )
  )
}

describe('Q10 — operação concluída gera registro', () => {
  it('o registro devolvido pela API aparece na tela', () => {
    const html = renderizar([operacao('1', '2026-10-30T12:00:00Z')])
    expect(linhas(html)).toHaveLength(1)
    expect(html).toContain('1 operação')
  })

  it('sem registros, a tela informa que nenhuma operação foi registrada', () => {
    expect(renderizar([])).toContain('Nenhuma operação registrada')
  })
})

describe('Q10 — data, tipo e responsável aparecem', () => {
  it('mostra data e hora local, tipo, entidade e responsável', () => {
    const [linha] = linhas(
      renderizar([
        operacao('7', '2026-10-30T12:15:00Z', {
          operacao: 'Voucher utilizado',
          entidade: 'Voucher',
          entidade_id: 'vch-7',
          responsavel: 'Bruno Caixa',
        }),
      ])
    )
    expect(linha).toEqual([
      '30/10/2026, 09:15',
      'Voucher utilizado',
      'Voucher#vch-7',
      'Bruno Caixa',
    ])
  })

  it('operação sem responsável mostra "Não informado" em vez de ficar em branco', () => {
    const [linha] = linhas(
      renderizar([operacao('1', '2026-10-30T12:00:00Z', { responsavel: null })])
    )
    expect(linha[3]).toBe('Não informado')
  })
})

describe('Q10 — várias operações saem em ordem cronológica', () => {
  // Fora de ordem e com fusos diferentes, como pode vir da API.
  const varias = [
    operacao('c', '2026-10-30T10:00:00-03:00'),
    operacao('a', '2026-10-29T09:00:00Z'),
    operacao('e', '2026-10-31T08:00:00.500Z'),
    operacao('b', '2026-10-30T12:59:59Z'),
    operacao('d', '2026-10-31T08:00:00Z'),
  ]

  it('a tela lista da mais recente para a mais antiga', () => {
    const datas = linhas(renderizar(varias)).map((linha) => linha[0])
    expect(datas).toEqual([
      '31/10/2026, 05:00',
      '31/10/2026, 05:00',
      '30/10/2026, 10:00',
      '30/10/2026, 09:59',
      '29/10/2026, 06:00',
    ])
    expect(filtrarEOrdenarOperacoes(varias, semFiltros).map((o) => o.id)).toEqual([
      'e',
      'd',
      'c',
      'b',
      'a',
    ])
  })

  it('a ordem continua na segunda página (10 por página)', () => {
    const doze = Array.from({ length: 12 }, (_, i) =>
      operacao(String(i + 1), `2026-10-${String(10 + i).padStart(2, '0')}T15:00:00Z`)
    ).reverse()
    const html = renderizar(doze)
    expect(linhas(html).map((linha) => linha[0].slice(0, 5))).toEqual([
      '21/10',
      '20/10',
      '19/10',
      '18/10',
      '17/10',
      '16/10',
      '15/10',
      '14/10',
      '13/10',
      '12/10',
    ])
    expect(html).toContain('Página 1 de 2')
  })

  it('o filtro de período usa a mesma data que a tela mostra (horário local)', () => {
    // 01:30 UTC do dia 31 é 22:30 do dia 30 em Brasília: aparece como 30/10, então o filtro
    // "de 30/10 até 30/10" precisa incluí-la.
    const noite = operacao('n', '2026-10-31T01:30:00Z')
    expect(linhas(renderizar([noite]))[0][0]).toBe('30/10/2026, 22:30')
    const filtro = { ...semFiltros, dataInicio: '2026-10-30', dataFim: '2026-10-30' }
    expect(filtrarEOrdenarOperacoes([noite], filtro).map((o) => o.id)).toEqual(['n'])
  })
})

describe('Q10 — acesso negado a quem não tem permissão', () => {
  const dados = new Map<string, string>()
  globalThis.localStorage = {
    getItem: (chave: string) => dados.get(chave) ?? null,
    setItem: (chave: string, valor: string) => void dados.set(chave, valor),
    removeItem: (chave: string) => void dados.delete(chave),
  } as Storage

  afterEach(() => dados.clear())

  const perfilDoPapel = { admin: 'Administrador', gestor: 'Gestor', cliente: 'Cliente' } as const

  function usuarioDe(papel: PapelUsuario): Usuario {
    return { id: '1', nome: 'Teste', email: 't@t', perfil: perfilDoPapel[papel], papel }
  }

  function logar(papel: PapelUsuario) {
    dados.set('token', 'token-de-teste')
    dados.set('usuario', JSON.stringify(usuarioDe(papel)))
  }

  // Mesmo loader usado na rota /historico-operacoes (router/index.tsx).
  function acessar() {
    const loader = exigirPermissao(PERMISSOES.logsVer)
    const request = new Request('http://localhost/historico-operacoes')
    try {
      return loader({ request, params: {}, context: undefined } as never)
    } catch (resposta) {
      return (resposta as Response).headers.get('Location')
    }
  }

  it('Administrador acessa a tela', () => {
    logar('admin')
    expect(acessar()).toBeNull()
  })

  it.each(['gestor', 'cliente'] as const)('%s é mandado para /acesso-negado', (papel) => {
    logar(papel)
    expect(acessar()).toBe('/acesso-negado')
  })

  it('sem login, vai para /login', () => {
    expect(acessar()).toBe('/login')
  })

  it('o item do menu só aparece para o Administrador', () => {
    const temItem = (papel: PapelUsuario) =>
      menuDoUsuario(usuarioDe(papel)).some((secao) =>
        secao.itens.some((item) => item.to === '/historico-operacoes')
      )
    expect(temItem('admin')).toBe(true)
    expect(temItem('gestor')).toBe(false)
    expect(temItem('cliente')).toBe(false)
  })
})

const semFiltros = { entidade: '', tipo: '', dataInicio: '', dataFim: '' }
