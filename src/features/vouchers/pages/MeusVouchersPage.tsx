import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Ticket, CheckCircle2, Clock, Ban, AlertCircle } from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { Pagination } from '@/components/common/Pagination'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/EmptyState'
import { ErroConsulta } from '@/components/common/ErroConsulta'
import { getErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDate } from '@/lib/utils'
import {
  listarMeusVouchers,
  obterMeuVoucher,
  type VoucherResumoResponse,
} from '../services/vouchers.service'

type FiltroStatus = 'Todos' | 'Disponível' | 'Utilizado' | 'Expirado' | 'Cancelado'

const ABAS: FiltroStatus[] = ['Todos', 'Disponível', 'Utilizado', 'Expirado', 'Cancelado']
const PAGE_SIZE = 12

const STATUS_CONFIG: Record<string, { icon: React.ElementType; cor: string; bg: string; borda: string }> = {
  Disponível: { icon: CheckCircle2, cor: 'text-emerald-700', bg: 'bg-emerald-50', borda: 'border-emerald-200' },
  Utilizado: { icon: CheckCircle2, cor: 'text-blue-700', bg: 'bg-blue-50', borda: 'border-blue-200' },
  Expirado: { icon: Clock, cor: 'text-amber-700', bg: 'bg-amber-50', borda: 'border-amber-200' },
  Cancelado: { icon: Ban, cor: 'text-red-700', bg: 'bg-red-50', borda: 'border-red-200' },
}

const CONFIG_PADRAO = {
  icon: AlertCircle,
  cor: 'text-slate-600',
  bg: 'bg-slate-50',
  borda: 'border-slate-200',
}

function CardVoucher({ voucher, onAbrir }: { voucher: VoucherResumoResponse; onAbrir: () => void }) {
  const cfg = STATUS_CONFIG[voucher.status] ?? CONFIG_PADRAO
  const Icon = cfg.icon

  return (
    <button
      type="button"
      onClick={onAbrir}
      className={`w-full overflow-hidden rounded-2xl border text-left transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${cfg.borda} ${cfg.bg}`}
    >
      <div className="px-5 py-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon size={16} className={cfg.cor} aria-hidden="true" />
            <span className={`text-xs font-semibold ${cfg.cor}`}>{voucher.status}</span>
          </div>
          <span className="font-mono text-xs text-slate-400">{voucher.codigo}</span>
        </div>
        <p className="mt-3 text-base font-bold text-slate-900">{voucher.campanhaNome}</p>
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
          <span>Gerado em {formatDate(voucher.dataGeracao)}</span>
          {voucher.dataValidade && <span>Válido até {formatDate(voucher.dataValidade)}</span>}
          {voucher.dataUtilizacao && <span>Utilizado em {formatDate(voucher.dataUtilizacao)}</span>}
        </div>
      </div>
    </button>
  )
}

function DetalheVoucher({ codigo }: { codigo: string }) {
  const query = useQuery({
    queryKey: ['meus-vouchers', 'detalhe', codigo],
    queryFn: () => obterMeuVoucher(codigo),
  })

  if (query.isLoading) return <LoadingState message="Carregando voucher…" />
  if (query.isError || !query.data) {
    return (
      <ErroConsulta
        message={getErrorMessage(query.error, 'Não foi possível carregar o voucher.')}
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    )
  }

  const v = query.data
  const c = v.campanha
  const beneficio =
    c.valorBeneficio == null
      ? null
      : c.unidadeValor === 'PERCENTUAL'
        ? `${c.valorBeneficio}%`
        : c.unidadeValor === 'MONETARIO'
          ? formatCurrency(c.valorBeneficio)
          : String(c.valorBeneficio)

  const linhas: [string, string | null][] = [
    ['Status', v.status],
    ['Benefício', beneficio ? `${c.tipoBeneficio} — ${beneficio}` : c.tipoBeneficio],
    ['Gerado em', formatDate(v.dataGeracao)],
    ['Válido até', v.dataValidade ? formatDate(v.dataValidade) : null],
    ['Utilizado em', v.dataUtilizacao ? formatDate(v.dataUtilizacao) : null],
    ['Valor mínimo da compra', v.restricoes?.valorMinimo != null ? formatCurrency(v.restricoes.valorMinimo) : null],
  ]

  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-sm font-bold text-slate-900">{v.codigo}</p>
        <p className="mt-1 text-base font-semibold text-slate-800">{c.nome}</p>
        {c.descricao && <p className="mt-1 text-sm text-slate-500">{c.descricao}</p>}
      </div>
      <dl className="space-y-2 text-sm">
        {linhas
          .filter(([, valor]) => valor)
          .map(([rotulo, valor]) => (
            <div key={rotulo} className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2 last:border-0">
              <dt className="text-slate-500">{rotulo}</dt>
              <dd className="text-right font-medium text-slate-800">{valor}</dd>
            </div>
          ))}
      </dl>
      <p className="text-xs text-slate-400">
        Campanha válida de {formatDate(c.dataInicio)} a {formatDate(c.dataFim)}.
      </p>
    </div>
  )
}

export default function MeusVouchersPage() {
  const [aba, setAba] = useState<FiltroStatus>('Todos')
  const [pagina, setPagina] = useState(1)
  const [aberto, setAberto] = useState<string | null>(null)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['meus-vouchers', aba, pagina],
    queryFn: () => listarMeusVouchers(aba === 'Todos' ? undefined : aba, pagina, PAGE_SIZE),
    placeholderData: keepPreviousData,
  })

  const vouchers: VoucherResumoResponse[] = data?.items ?? []
  const totalPaginas = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE))

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Meus Vouchers</h1>
        <p className="mt-1 text-sm text-slate-500">Consulte os vouchers disponíveis e o histórico de uso.</p>
      </div>

      <div role="tablist" aria-label="Filtrar por status" className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1">
        {ABAS.map((a) => (
          <button
            key={a}
            type="button"
            role="tab"
            aria-selected={aba === a}
            onClick={() => {
              setAba(a)
              setPagina(1)
            }}
            className={`flex-shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              aba === a ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState message="Carregando vouchers…" />
      ) : isError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50">
          <ErrorState message={getErrorMessage(error, 'Não foi possível carregar os vouchers.')} />
        </div>
      ) : vouchers.length === 0 ? (
        <EmptyState
          bordered
          icon={Ticket}
          title={aba === 'Todos' ? 'Nenhum voucher encontrado' : `Nenhum voucher ${aba.toLowerCase()}`}
          description={aba === 'Todos' ? 'Seus vouchers aparecerão aqui após uma compra elegível.' : undefined}
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {vouchers.map((v) => (
              <CardVoucher key={v.id} voucher={v} onAbrir={() => setAberto(v.codigo)} />
            ))}
          </div>
          <div className="overflow-hidden rounded-2xl">
            <Pagination page={pagina} totalPages={totalPaginas} onChange={setPagina} />
          </div>
        </>
      )}

      <Modal open={!!aberto} onClose={() => setAberto(null)} title="Detalhes do voucher">
        {aberto && <DetalheVoucher codigo={aberto} />}
      </Modal>
    </div>
  )
}
