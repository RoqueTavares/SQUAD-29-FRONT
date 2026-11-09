import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Activity, CalendarClock, ClipboardCheck, Megaphone, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/common/Card'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { usePermissao } from '@/features/auth/usePermissao'
import { PERMISSOES } from '@/features/auth/perfis'
import { listarCampanhas } from '@/features/campanhas/services/campanhas.service'
import { listarSolicitacoes } from '@/features/aprovacao/services/solicitacoes.service'
import { STATUS_AGUARDANDO } from '@/features/aprovacao/types'
import { getErrorMessage } from '@/lib/api-error'
import { formatDateOnly, formatDateTime } from '@/lib/utils'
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
    <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-colors hover:border-blue-200">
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
  return to ? <Link to={to}>{conteudo}</Link> : conteudo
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
