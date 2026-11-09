import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CircleCheck,
  Clock3,
  RefreshCw,
  Ticket,
  UsersRound,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { formatDateOnly } from '@/lib/utils'
import { obterCampanha, obterDesempenho } from '../services/campanhas.service'
import { ScreenState } from '@/components/common/ScreenState'
import { calcularTaxaUtilizacao } from '../services/desempenho'

const formatarNumero = (valor: number) => valor.toLocaleString('pt-BR')

export default function DesempenhoCampanhaPage() {
  const navigate = useNavigate()
  const { id = '' } = useParams<{ id: string }>()
  const campanhaQuery = useQuery({
    queryKey: ['campanhas', 'detalhe', id],
    queryFn: () => obterCampanha(id),
    enabled: !!id,
  })
  const {
    data: desempenho,
    isLoading: carregandoDesempenho,
    isFetching,
    isError,
    refetch,
    dataUpdatedAt,
  } = useQuery({
    queryKey: ['campanhas', 'desempenho', id],
    queryFn: () => obterDesempenho(id),
    enabled: !!id,
  })
  const campanha = campanhaQuery.data
  const isLoading = campanhaQuery.isLoading || carregandoDesempenho

  if (!isLoading && !campanha) {
    return (
      <ScreenState
        type="empty"
        title="Campanha não encontrada"
        action={
          <button
            type="button"
            onClick={() => navigate('/campanhas')}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Voltar para campanhas
          </button>
        }
      />
    )
  }

  if (isLoading) {
    return (
      <ScreenState type="loading" title="Carregando desempenho da campanha…" />
    )
  }

  if (isError && !desempenho) {
    return (
      <ScreenState
        type="error"
        title="Não foi possível carregar o desempenho"
        description="Verifique sua conexão e tente novamente."
        onRetry={() => void refetch()}
        retrying={isFetching}
      />
    )
  }

  if (!desempenho || !campanha) return null

  const taxaUtilizacao = calcularTaxaUtilizacao(desempenho)
  const semVouchers = desempenho.gerados === 0
  const metricas = [
    {
      label: 'Vouchers gerados',
      valor: desempenho.gerados,
      detalhe: 'Total emitido pela campanha',
      icon: Ticket,
      cor: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Vouchers utilizados',
      valor: desempenho.utilizados,
      detalhe: 'Resgatados pelos clientes',
      icon: CircleCheck,
      cor: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Vouchers expirados',
      valor: desempenho.expirados,
      detalhe: 'Não utilizados até o vencimento',
      icon: Clock3,
      cor: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Clientes contemplados',
      valor: desempenho.clientesContemplados,
      detalhe: 'Clientes que receberam vouchers',
      icon: UsersRound,
      cor: 'bg-violet-50 text-violet-600',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(`/campanhas/${campanha.id}`)}
        className="mb-5 flex items-center gap-2 text-sm text-slate-900 transition-colors hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar ao detalhe da campanha
      </button>

      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-600">Desempenho da campanha</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">{campanha.nome}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" />
              {formatDateOnly(campanha.dataInicio)} – {formatDateOnly(campanha.dataFim)}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-900">
              {campanha.status}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          {isFetching ? 'Atualizando...' : 'Atualizar'}
        </button>
      </header>
      <p className="mb-4 -mt-5 text-xs text-slate-400" aria-live="polite">
        Consolidado atualizado às{' '}
        {new Date(dataUpdatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
      </p>
      {isError && (
        <p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Não foi possível atualizar os indicadores. Os últimos dados carregados continuam sendo exibidos.
        </p>
      )}

      <section aria-label="Métricas da campanha" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricas.map(({ label, valor, detalhe, icon: Icon, cor }) => (
          <article
            key={label}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-400">{label}</p>
                <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                  {formatarNumero(valor)}
                </p>
              </div>
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${cor}`}>
                <Icon className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-4 text-xs text-slate-400">{detalhe}</p>
          </article>
        ))}
      </section>

      <section className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-400">Taxa de utilização</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {taxaUtilizacao.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {formatarNumero(desempenho.utilizados)} de{' '}
              {formatarNumero(desempenho.gerados)} vouchers gerados foram utilizados
            </p>
          </div>
          <div className="w-full sm:max-w-md">
            <div
              className="h-3 overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-label="Taxa de utilização dos vouchers"
              aria-valuenow={taxaUtilizacao}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${Math.min(taxaUtilizacao, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {semVouchers && (
        <section className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Ticket className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Nenhum voucher gerado ainda</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            Quando os vouchers desta campanha forem gerados, os dados de utilização e de clientes
            contemplados aparecerão aqui.
          </p>
        </section>
      )}
    </div>
  )
}
