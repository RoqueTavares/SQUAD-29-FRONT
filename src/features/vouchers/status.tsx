import { cn } from '@/lib/utils'
import type { StatusVoucher } from './types'

const ESTILO_STATUS_VOUCHER: Record<StatusVoucher, { badge: string; ponto: string }> = {
  Disponível: { badge: 'border-green-200 bg-green-50 text-green-700', ponto: 'bg-green-500' },
  Utilizado: { badge: 'border-blue-200 bg-blue-50 text-blue-700', ponto: 'bg-blue-500' },
  Expirado: { badge: 'border-amber-200 bg-amber-50 text-amber-700', ponto: 'bg-amber-500' },
  Cancelado: { badge: 'border-slate-200 bg-slate-100 text-slate-500', ponto: 'bg-slate-400' },
}

// A API devolve o status como texto; um valor fora dos quatro conhecidos aparece em cinza.
const ESTILO_DESCONHECIDO = ESTILO_STATUS_VOUCHER.Cancelado

export function estiloStatusVoucher(status: string) {
  return ESTILO_STATUS_VOUCHER[status as StatusVoucher] ?? ESTILO_DESCONHECIDO
}

export function StatusVoucherBadge({ status }: { status: string }) {
  const estilo = estiloStatusVoucher(status)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold',
        estilo.badge
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', estilo.ponto)} />
      {status}
    </span>
  )
}
