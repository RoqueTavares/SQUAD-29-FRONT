import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { Ticket, CheckCircle2, Clock, Ban, AlertCircle } from 'lucide-react'
import { getErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import { obterUsuario } from '@/lib/sessao'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { listarVouchersPorCliente, type VoucherResumoResponse } from '../services/vouchers.service'

type FiltroStatus = 'Todos' | 'Disponível' | 'Utilizado' | 'Expirado' | 'Cancelado'

const ABAS: FiltroStatus[] = ['Todos', 'Disponível', 'Utilizado', 'Expirado', 'Cancelado']
const TAMANHO_PAGINA = 12

const STATUS_CONFIG: Record<string, { icon: React.ElementType; cor: string; bg: string; borda: string }> = {
  Disponível: { icon: CheckCircle2, cor: 'text-emerald-700', bg: 'bg-emerald-50', borda: 'border-emerald-200' },
  Utilizado: { icon: CheckCircle2, cor: 'text-blue-700', bg: 'bg-blue-50', borda: 'border-blue-200' },
  Expirado: { icon: Clock, cor: 'text-amber-700', bg: 'bg-amber-50', borda: 'border-amber-200' },
  Cancelado: { icon: Ban, cor: 'text-red-700', bg: 'bg-red-50', borda: 'border-red-200' },
}

const STATUS_DESCONHECIDO = {
  icon: AlertCircle,
  cor: 'text-slate-600',
  bg: 'bg-slate-50',
  borda: 'border-slate-200',
}

function CardVoucher({ voucher }: { voucher: VoucherResumoResponse }) {
  const cfg = STATUS_CONFIG[voucher.status] ?? STATUS_DESCONHECIDO
  const Icon = cfg.icon

  return (
    <li className={`overflow-hidden rounded-2xl border ${cfg.borda} ${cfg.bg} px-5 py-4`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon size={16} className={cfg.cor} aria-hidden="true" />
          <span className={`text-xs font-semibold ${cfg.cor}`}>{voucher.status}</span>
        </div>
        <span className="font-mono text-xs text-slate-500">{voucher.codigo}</span>
      </div>
      <p className="mt-3 text-base font-bold text-slate-900">{voucher.campanhaNome}</p>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
        <span>Gerado em {formatDate(voucher.dataGeracao)}</span>
        {voucher.dataValidade && <span>Válido até {formatDate(voucher.dataValidade)}</span>}
        {voucher.dataUtilizacao && <span>Utilizado em {formatDate(voucher.dataUtilizacao)}</span>}
      </div>
    </li>
  )
}

export default function MeusVouchersPage() {
  const [aba, setAba] = useState<FiltroStatus>('Todos')
  const [pagina, setPagina] = useState(1)
  const usuario = obterUsuario()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['meus-vouchers', usuario?.id, aba, pagina],
    queryFn: () =>
      listarVouchersPorCliente(usuario!.id, aba === 'Todos' ? undefined : aba, pagina, TAMANHO_PAGINA),
    enabled: !!usuario?.id,
    placeholderData: keepPreviousData,
  })

  const vouchers = data?.items ?? []
  const totalPaginas = Math.max(1, Math.ceil((data?.total ?? 0) / TAMANHO_PAGINA))

  return (
    <div className="space-y-5">
      <PageHeader title="Meus vouchers" description="Acompanhe os vouchers gerados para você." />

      <div
        role="tablist"
        aria-label="Filtrar por status"
        className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1"
      >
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
        <ErrorState message={getErrorMessage(error, 'Não foi possível carregar os vouchers.')} />
      ) : vouchers.length === 0 ? (
        <EmptyState
          bordered
          icon={Ticket}
          title={aba === 'Todos' ? 'Nenhum voucher encontrado' : `Nenhum voucher ${aba.toLowerCase()}`}
          description={aba === 'Todos' ? 'Seus vouchers aparecerão aqui após uma compra elegível.' : undefined}
        />
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {vouchers.map((v) => (
              <CardVoucher key={v.id} voucher={v} />
            ))}
          </ul>
          <div className="overflow-hidden rounded-2xl">
            <Pagination page={pagina} totalPages={totalPaginas} onChange={setPagina} />
          </div>
        </>
      )}
    </div>
  )
}
