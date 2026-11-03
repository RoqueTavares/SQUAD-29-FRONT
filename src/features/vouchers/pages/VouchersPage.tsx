import { Link } from 'react-router-dom'
import { ArrowRight, Ticket } from 'lucide-react'
import { ScreenState } from '@/components/common/ScreenState'
import { useAppContext } from '@/context/AppContext'

function corStatus(status: string) {
  if (status === 'Disponível') return 'bg-green-50 text-green-700'
  if (status === 'Cancelado') return 'bg-red-50 text-red-700'
  if (status === 'Expirado') return 'bg-amber-50 text-amber-700'
  return 'bg-slate-100 text-slate-900'
}

export default function VouchersPage() {
  const { vouchers } = useAppContext()

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Vouchers</h1>
        <p className="mt-1 text-sm text-slate-400">Consulte os vouchers e acompanhe a situação de cada um.</p>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {vouchers.length === 0 ? (
          <ScreenState type="empty" title="Nenhum voucher encontrado" />
        ) : (
          <div className="divide-y divide-slate-100">
            {vouchers.map((voucher) => (
              <Link
                key={voucher.id}
                to={`/vouchers/${voucher.id}`}
                className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Ticket className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{voucher.codigo}</p>
                    <p className="truncate text-xs text-slate-400">
                      {voucher.campanha} · {voucher.usuario}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${corStatus(voucher.status)}`}>
                    {voucher.status}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
