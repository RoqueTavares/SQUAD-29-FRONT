import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Ticket, CheckCircle2, Clock, Ban, AlertCircle } from 'lucide-react'
import { getErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import { obterUsuario } from '@/lib/sessao'
import { listarVouchersPorCliente, type VoucherResumoResponse } from '../services/vouchers.service'

type FiltroStatus = 'Todos' | 'Disponível' | 'Utilizado' | 'Expirado' | 'Cancelado'

const ABAS: FiltroStatus[] = ['Todos', 'Disponível', 'Utilizado', 'Expirado', 'Cancelado']

const STATUS_CONFIG: Record<string, { icon: React.ElementType; cor: string; bg: string; borda: string }> = {
  Disponível: { icon: CheckCircle2, cor: 'text-emerald-700', bg: 'bg-emerald-50', borda: 'border-emerald-200' },
  Utilizado: { icon: CheckCircle2, cor: 'text-blue-700', bg: 'bg-blue-50', borda: 'border-blue-200' },
  Expirado: { icon: Clock, cor: 'text-amber-700', bg: 'bg-amber-50', borda: 'border-amber-200' },
  Cancelado: { icon: Ban, cor: 'text-red-700', bg: 'bg-red-50', borda: 'border-red-200' },
}

function CardVoucher({ voucher }: { voucher: VoucherResumoResponse }) {
  const cfg = STATUS_CONFIG[voucher.status] ?? {
    icon: AlertCircle,
    cor: 'text-slate-600',
    bg: 'bg-slate-50',
    borda: 'border-slate-200',
  }
  const Icon = cfg.icon

  return (
    <div className={`overflow-hidden rounded-2xl border ${cfg.borda} ${cfg.bg}`}>
      <div className="px-5 py-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon size={16} className={cfg.cor} />
            <span className={`text-xs font-semibold ${cfg.cor}`}>{voucher.status}</span>
          </div>
          <span className="font-mono text-xs text-slate-400">{voucher.codigo}</span>
        </div>
        <p className="mt-3 text-base font-bold text-slate-900">{voucher.campanha_nome}</p>
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
          <span>Gerado em {formatDate(voucher.data_geracao)}</span>
          {voucher.data_validade && <span>Válido até {formatDate(voucher.data_validade)}</span>}
          {voucher.data_utilizacao && <span>Utilizado em {formatDate(voucher.data_utilizacao)}</span>}
        </div>
      </div>
    </div>
  )
}

export default function MeusVouchersPage() {
  const [aba, setAba] = useState<FiltroStatus>('Todos')
  const usuario = obterUsuario()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['meus-vouchers', usuario?.id, aba],
    queryFn: () =>
      listarVouchersPorCliente(usuario!.id, aba === 'Todos' ? undefined : aba, 1, 50),
    enabled: !!usuario?.id,
  })

  const vouchers: VoucherResumoResponse[] = data?.items ?? []

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Meus Vouchers</h1>
        <p className="mt-1 text-sm text-slate-500">Gerencie e utilize seus vouchers disponíveis.</p>
      </div>

      {/* Abas de filtro */}
      <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1">
        {ABAS.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setAba(a)}
            className={`flex-shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              aba === a
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      {/* Conteúdo */}
      {isLoading ? (
        <div className="py-16 text-center text-sm text-slate-400">Carregando vouchers…</div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-8 text-center text-sm text-red-600">
          {getErrorMessage(error, 'Não foi possível carregar os vouchers.')}
        </div>
      ) : vouchers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <Ticket size={36} className="mx-auto mb-3 text-slate-300" />
          <p className="text-sm font-medium text-slate-400">
            {aba === 'Todos' ? 'Nenhum voucher encontrado' : `Nenhum voucher ${aba.toLowerCase()}`}
          </p>
          {aba === 'Todos' && (
            <p className="mt-1 text-xs text-slate-400">
              Seus vouchers aparecerão aqui após uma compra elegível.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vouchers.map((v) => (
            <CardVoucher key={v.id} voucher={v} />
          ))}
        </div>
      )}
    </div>
  )
}
