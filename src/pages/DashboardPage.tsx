import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Activity, CalendarClock, ClipboardCheck, Megaphone, Ticket, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/common/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { ErroConsulta } from '@/components/common/ErroConsulta'
import { btnSecondary, inputClass } from '@/components/common/form'
import { StatusBadge } from '@/components/common/StatusBadge'
import { usePermissao } from '@/features/auth/usePermissao'
import { PERMISSOES } from '@/features/auth/perfis'
import { listarCampanhas, obterDesempenhoResumo } from '@/features/campanhas/services/campanhas.service'
import { formatarPercentual } from '@/features/campanhas/format'
import { listarSolicitacoes } from '@/features/aprovacao/services/solicitacoes.service'
import { STATUS_AGUARDANDO } from '@/features/aprovacao/types'
import { getErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDateOnly, formatDateTime } from '@/lib/utils'
import { tomSituacaoCampanha, tomStatusCampanha } from '@/lib/status'

interface MetricaProps {
  titulo: string
  valor: number | undefined
  detalhe: string
  icon: LucideIcon
  to?: string
  carregando: boolean
}

function Metrica({ titulo, valor, detalhe, icon: Icon, to, carregando }: MetricaProps) {
  const conteudo = (
    <div className="flex h-full min-h-[8.5rem] items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-colors hover:border-blue-200">
      <div>
        <p className="text-sm font-medium text-slate-500">{titulo}</p>
        <p className="mt-2 text-3xl font-bold text-slate-900">{carregando ? '…' : (valor ?? '—')}</p>
        <p className="mt-1 text-xs text-slate-400">{detalhe}</p>
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#CBE1FF]">
        <Icon className="h-6 w-6 text-[#155DFC]" aria-hidden="true" />
      </div>
    </div>
  )
  return to ? (
    <Link to={to} className="block h-full">
      {conteudo}
    </Link>
  ) : (
    conteudo
  )
}

function Indicador({ rotulo, valor, destaque = false }: { rotulo: string; valor: string | number; destaque?: boolean }) {
  return (
    <div className={`rounded-xl px-4 py-3 ${destaque ? 'bg-blue-50' : 'bg-slate-50'}`}>
      <dt className="text-xs text-slate-500">{rotulo}</dt>
      <dd className="mt-1 text-xl font-bold text-slate-900">{valor}</dd>
    </div>
  )
}

function DesempenhoVouchers() {
  const [de, setDe] = useState('')
  const [ate, setAte] = useState('')
  const periodoInvalido = !!de && !!ate && ate < de

  const query = useQuery({
    queryKey: ['campanhas', 'desempenho-resumo', de, ate],
    queryFn: () => obterDesempenhoResumo(de || undefined, ate || undefined),
    enabled: !periodoInvalido,
  })
  const r = query.data

  return (
    <Card
      title="Desempenho de vouchers"
      subtitle={r ? `${r.totalCampanhas} ${r.totalCampanhas === 1 ? 'campanha' : 'campanhas'} no período` : undefined}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="dash-de">
            De
          </label>
          <input id="dash-de" type="date" value={de} max={ate || undefined} onChange={(e) => setDe(e.target.value)} className={`${inputClass} w-auto py-1.5`} />
          <span className="text-xs text-slate-400">até</span>
          <label className="sr-only" htmlFor="dash-ate">
            Até
          </label>
          <input id="dash-ate" type="date" value={ate} min={de || undefined} onChange={(e) => setAte(e.target.value)} className={`${inputClass} w-auto py-1.5`} />
          {(de || ate) && (
            <button
              type="button"
              onClick={() => {
                setDe('')
                setAte('')
              }}
              className={`${btnSecondary} px-3 py-1.5 text-xs`}
            >
              Limpar
            </button>
          )}
        </div>
      }
    >
      {periodoInvalido ? (
        <p role="alert" className="text-sm text-red-600">
          A data final deve ser igual ou posterior à data inicial.
        </p>
      ) : query.isLoading ? (
        <LoadingState message="Carregando desempenho…" />
      ) : query.isError ? (
        <ErroConsulta
          message={getErrorMessage(query.error, 'Não foi possível carregar o desempenho dos vouchers.')}
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      ) : !r || r.gerados === 0 ? (
        <EmptyState icon={Ticket} title="Nenhum voucher gerado no período" description="Ajuste o período ou aguarde novas compras elegíveis." />
      ) : (
        <div className="space-y-6">
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Indicador rotulo="Gerados" valor={r.gerados} />
            <Indicador rotulo="Utilizados" valor={r.porStatus.utilizado} />
            <Indicador rotulo="Expirados" valor={r.porStatus.expirado} />
            <Indicador rotulo="Taxa de utilização" valor={formatarPercentual(r.taxaUtilizacao)} destaque />
            <Indicador rotulo="Clientes contemplados" valor={r.clientesContemplados} />
            <Indicador rotulo="Desconto total" valor={formatCurrency(r.descontoTotal)} destaque />
          </dl>

          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Top campanhas</h3>
            {r.topCampanhas.length === 0 ? (
              <p className="text-sm text-slate-400">Sem campanhas com vouchers no período.</p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100">
                {r.topCampanhas.map((c) => (
                  <li key={c.campanhaId}>
                    <Link to={`/campanhas/${c.campanhaId}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-blue-50/30">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">{c.nome}</p>
                        <p className="text-xs text-slate-400">
                          {c.gerados} gerados · {c.utilizados} utilizados · {formatarPercentual(c.taxaUtilizacao)}
                        </p>
                      </div>
                      <span className="flex-shrink-0 text-sm font-medium text-slate-700">{formatCurrency(c.descontoTotal)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}

export default function DashboardPage() {
  const { can } = usePermissao()
  const verCampanhas = can(PERMISSOES.campanhasVer)
  const verSolicitacoes = verCampanhas || can(PERMISSOES.campanhasAprovar)

  const total = useQuery({
    queryKey: ['campanhas', 'dash', 'total'],
    queryFn: () => listarCampanhas({ pageSize: 1 }),
    enabled: verCampanhas,
  })
  const ativas = useQuery({
    queryKey: ['campanhas', 'dash', 'ativas'],
    queryFn: () => listarCampanhas({ pageSize: 1, situacao: 'Ativa' }),
    enabled: verCampanhas,
  })
  const agendadas = useQuery({
    queryKey: ['campanhas', 'dash', 'agendadas'],
    queryFn: () => listarCampanhas({ pageSize: 1, situacao: 'Agendada' }),
    enabled: verCampanhas,
  })
  const recentes = useQuery({
    queryKey: ['campanhas', 'dash', 'recentes'],
    queryFn: () => listarCampanhas({ pageSize: 5 }),
    enabled: verCampanhas,
  })
  const pendentes = useQuery({
    queryKey: ['solicitacoes', 'dash', 'pendentes'],
    queryFn: () => listarSolicitacoes(STATUS_AGUARDANDO, 1, 5),
    enabled: verSolicitacoes,
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Painel"
        description="Acompanhe as campanhas de vouchers e o andamento das aprovações."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {verCampanhas && (
          <>
            <Metrica
              titulo="Campanhas ativas"
              valor={ativas.data?.total}
              detalhe={`${total.data?.total ?? 0} no total`}
              icon={Megaphone}
              to="/campanhas"
              carregando={ativas.isLoading}
            />
            <Metrica
              titulo="Campanhas agendadas"
              valor={agendadas.data?.total}
              detalhe="Aprovadas, ainda não iniciadas"
              icon={CalendarClock}
              to="/campanhas"
              carregando={agendadas.isLoading}
            />
          </>
        )}
        {verSolicitacoes && (
          <Metrica
            titulo="Aprovações pendentes"
            valor={pendentes.data?.total}
            detalhe="Na fila de análise"
            icon={ClipboardCheck}
            to="/aprovacao"
            carregando={pendentes.isLoading}
          />
        )}
        {verCampanhas && (
          <Metrica
            titulo="Total de campanhas"
            valor={total.data?.total}
            detalhe="Todas as situações"
            icon={Activity}
            carregando={total.isLoading}
          />
        )}
      </div>

      {verCampanhas && <DesempenhoVouchers />}

      <div className="grid gap-6 lg:grid-cols-2">
        {verCampanhas && (
          <Card flush title="Campanhas recentes" subtitle="As 5 últimas criadas">
            {recentes.isLoading ? (
              <LoadingState />
            ) : recentes.isError ? (
              <ErrorState message={getErrorMessage(recentes.error)} />
            ) : (recentes.data?.items ?? []).length === 0 ? (
              <EmptyState icon={Megaphone} title="Nenhuma campanha cadastrada" />
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentes.data!.items.map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/campanhas/${c.id}`}
                      className="flex items-center justify-between gap-3 px-6 py-3 hover:bg-blue-50/30"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">{c.nome}</p>
                        <p className="text-xs text-slate-400">
                          {formatDateOnly(c.dataInicio)} a {formatDateOnly(c.dataFim)}
                        </p>
                      </div>
                      <div className="flex flex-shrink-0 gap-2">
                        <StatusBadge tom={tomStatusCampanha(c.status)}>{c.status}</StatusBadge>
                        <StatusBadge tom={tomSituacaoCampanha(c.situacao)}>{c.situacao}</StatusBadge>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {verSolicitacoes && (
          <Card flush title="Aguardando análise" subtitle="Solicitações mais recentes">
            {pendentes.isLoading ? (
              <LoadingState />
            ) : pendentes.isError ? (
              <ErrorState message={getErrorMessage(pendentes.error)} />
            ) : (pendentes.data?.items ?? []).length === 0 ? (
              <EmptyState icon={ClipboardCheck} title="Nenhuma solicitação pendente" />
            ) : (
              <ul className="divide-y divide-slate-100">
                {pendentes.data!.items.map((s) => (
                  <li key={s.id}>
                    <Link
                      to={`/aprovacao/${s.id}`}
                      className="flex items-center justify-between gap-3 px-6 py-3 hover:bg-blue-50/30"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">{s.nome}</p>
                        <p className="text-xs text-slate-400">
                          {s.administrador.nome} · {formatDateTime(s.dataSolicitacao)}
                        </p>
                      </div>
                      <span className="flex-shrink-0 text-xs font-medium text-blue-600">Analisar</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}
      </div>

      {!verCampanhas && !verSolicitacoes && (
        <Card>
          <EmptyState
            icon={Megaphone}
            title="Bem-vindo"
            description="Use o menu lateral para acessar as áreas liberadas para o seu perfil."
          />
        </Card>
      )}
    </div>
  )
}
