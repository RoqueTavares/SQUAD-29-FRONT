import { cn } from '@/lib/utils'
import { ROTULO_STATUS_VOUCHER, type StatusVoucher } from './types'

export const ESTILO_STATUS_VOUCHER: Record<StatusVoucher, { badge: string; ponto: string }> = {
  Disponivel: { badge: 'border-green-200 bg-green-50 text-green-700', ponto: 'bg-green-500' },
  Utilizado: { badge: 'border-blue-200 bg-blue-50 text-blue-700', ponto: 'bg-blue-500' },
  Expirado: { badge: 'border-amber-200 bg-amber-50 text-amber-700', ponto: 'bg-amber-500' },
  Cancelado: { badge: 'border-slate-200 bg-slate-100 text-slate-500', ponto: 'bg-slate-400' },
}

export function StatusVoucherBadge({ status }: { status: StatusVoucher }) {
  const estilo = ESTILO_STATUS_VOUCHER[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold',
        estilo.badge
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', estilo.ponto)} />
      {ROTULO_STATUS_VOUCHER[status]}
    </span>
  )
}
