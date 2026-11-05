import { Link } from 'react-router-dom'
import { Eye, Ticket } from 'lucide-react'
import { usePagination } from '@/hooks/usePagination'
import { getErrorMessage } from '@/lib/api-error'
import { formatarCpf } from '@/lib/cpf'
import { cn, formatDateOnly } from '@/lib/utils'
import { StatusVoucherBadge } from '@/features/vouchers/status'
import { ROTULO_STATUS_VOUCHER, STATUS_VOUCHER } from '@/features/vouchers/types'
import { useVouchersDaCampanha } from '../hooks/useVouchersDaCampanha'

const PAGE_SIZE = 5
const COLUNAS = ['Código', 'Cliente', 'Gerado em', 'Válido até', 'Status']

function LinhaCarregando() {
  return (
    <tr className="border-b border-slate-50">
      {[...COLUNAS, 'Ações'].map((coluna, i) => (
        <td key={coluna} className={i === 0 ? 'px-6 py-4' : 'px-4 py-4'}>
          <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
        </td>
      ))}
    </tr>
  )
}

interface VouchersDaCampanhaProps {
  campanhaId: string
  campanhaNome: string
}

/** Vouchers gerados pela campanha aberta, com o status em destaque (F25, US010). */
export function VouchersDaCampanha({ campanhaId, campanhaNome }: VouchersDaCampanhaProps) {
  const { data: vouchers = [], isLoading, isError, error, refetch } = useVouchersDaCampanha(campanhaId)
  const { page, setPage, totalPages, pageData } = usePagination(vouchers, PAGE_SIZE)

  const primeiro = vouchers.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const ultimo = Math.min(page * PAGE_SIZE, vouchers.length)

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Vouchers da campanha</h2>
          <p className="mt-0.5 text-sm text-slate-500">{campanhaNome}</p>
        </div>

        {!isLoading && !isError && vouchers.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {STATUS_VOUCHER.map((status) => {
              const quantidade = vouchers.filter((voucher) => voucher.status === status).length
              return (
                <span
                  key={status}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-xs font-medium',
                    quantidade > 0
                      ? 'border-slate-200 bg-slate-50 text-slate-700'
                      : 'border-slate-100 text-slate-400'
                  )}
                >
                  {ROTULO_STATUS_VOUCHER[status]}: <span className="font-semibold">{quantidade}</span>
                </span>
              )
            })}
          </div>
        )}
      </div>

      {isError ? (
        <div role="alert" className="px-6 py-12 text-center">
          <p className="text-sm font-semibold text-red-700">Não foi possível carregar os vouchers</p>
          <p className="mt-1 text-sm text-red-600">{getErrorMessage(error)}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            Tentar novamente
          </button>
        </div>
      ) : !isLoading && vouchers.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <Ticket size={36} className="mx-auto mb-3 text-slate-300" />
          <p className="text-sm font-medium text-slate-500">Nenhum voucher gerado por esta campanha</p>
          <p className="mt-1 text-xs text-slate-400">
            Os vouchers aparecem aqui quando uma compra atende aos critérios da campanha.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                {COLUNAS.map((titulo, i) => (
                  <th
                    key={titulo}
                    className={cn(
                      'py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500',
                      i === 0 ? 'px-6' : 'px-4'
                    )}
                  >
                    {titulo}
                  </th>
                ))}
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 3 }, (_, i) => <LinhaCarregando key={i} />)
                : pageData.map((voucher) => (
                    <tr key={voucher.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30">
                      <td className="px-6 py-4 font-mono text-sm font-semibold text-slate-800">{voucher.codigo}</td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-slate-700">{voucher.cliente.nome}</p>
                        <p className="text-xs text-slate-400">{formatarCpf(voucher.cliente.cpf)}</p>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">{formatDateOnly(voucher.data_geracao)}</td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        {voucher.data_fim_validade ? formatDateOnly(voucher.data_fim_validade) : 'Sem prazo'}
                      </td>
                      <td className="px-4 py-4">
                        <StatusVoucherBadge status={voucher.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/vouchers/${voucher.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-blue-200 hover:text-blue-600"
                        >
                          <Eye size={13} />
                          Ver detalhes
                        </Link>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}

      {!isLoading && !isError && vouchers.length > 0 && (
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/40 px-6 py-4">
          <p className="text-xs text-slate-500">
            Exibindo {primeiro}–{ultimo} de {vouchers.length} {vouchers.length === 1 ? 'voucher' : 'vouchers'}
          </p>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                aria-label="Página anterior"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((numero) => (
                <button
                  key={numero}
                  type="button"
                  onClick={() => setPage(numero)}
                  aria-current={numero === page ? 'page' : undefined}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-all',
                    numero === page ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-200'
                  )}
                >
                  {numero}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                aria-label="Próxima página"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
              >
                ›
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
