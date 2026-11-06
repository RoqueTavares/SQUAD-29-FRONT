import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Search, Ticket } from 'lucide-react'
import { usePagination } from '@/hooks/usePagination'
import { getErrorMessage } from '@/lib/api-error'
import { formatarCpf } from '@/lib/cpf'
import { cn, formatDateOnly } from '@/lib/utils'
import { useVouchers } from '../hooks/useVouchers'
import { StatusVoucherBadge } from '../status'
import { STATUS_VOUCHER, type StatusVoucher } from '../types'

const PAGE_SIZE = 8

function LinhaCarregando() {
  return (
    <tr className="border-b border-slate-50">
      {[24, 48, 36, 24, 24, 20, 16].map((largura, i) => (
        <td key={i} className={i === 0 ? 'px-6 py-4' : 'px-4 py-4'}>
          <div
            className="h-4 animate-pulse rounded bg-slate-100"
            style={{ width: `${largura * 4}px` }}
          />
        </td>
      ))}
    </tr>
  )
}

export default function VouchersPage() {
  const [status, setStatus] = useState<StatusVoucher | undefined>(undefined)
  const [busca, setBusca] = useState('')
  const { data: vouchers = [], isLoading, isError, error } = useVouchers(status)

  const termo = busca.trim().toLowerCase()
  const filtrados = vouchers.filter(
    (v) =>
      !termo ||
      v.codigo.toLowerCase().includes(termo) ||
      v.cliente.nome.toLowerCase().includes(termo) ||
      v.campanha_nome.toLowerCase().includes(termo)
  )

  const { page, setPage, totalPages, pageData } = usePagination(filtrados, PAGE_SIZE)

  const filtrarPorStatus = (novo: StatusVoucher | undefined) => {
    setStatus(novo)
    setPage(1)
  }

  const primeiro = filtrados.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const ultimo = Math.min(page * PAGE_SIZE, filtrados.length)

  const abas: Array<{ valor: StatusVoucher | undefined; rotulo: string }> = [
    { valor: undefined, rotulo: 'Todos' },
    ...STATUS_VOUCHER.map((s) => ({ valor: s, rotulo: s })),
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Vouchers</h1>
        <p className="mt-1 text-sm text-slate-500">
          Consulte os vouchers gerados pelas campanhas e acompanhe o histórico de cada um.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filtrar por status">
          {abas.map((aba) => (
            <button
              key={aba.rotulo}
              type="button"
              role="tab"
              aria-selected={status === aba.valor}
              onClick={() => filtrarPorStatus(aba.valor)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-sm font-medium transition-all',
                status === aba.valor
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
              )}
            >
              {aba.rotulo}
            </button>
          ))}
        </div>

        <div className="relative ml-auto min-w-56 flex-1 sm:max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por código, cliente ou campanha"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-800">
            {status ? `Vouchers — ${status}` : 'Todos os vouchers'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {isLoading
              ? 'Carregando…'
              : `${filtrados.length} ${filtrados.length === 1 ? 'voucher encontrado' : 'vouchers encontrados'}`}
          </p>
        </div>

        {isError ? (
          <div className="px-6 py-16 text-center text-sm text-red-500">
            {getErrorMessage(error, 'Não foi possível carregar os vouchers.')}
          </div>
        ) : !isLoading && pageData.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Ticket size={36} className="mx-auto mb-3 text-slate-300" />
            <p className="text-sm font-medium text-slate-500">Nenhum voucher encontrado</p>
            <p className="mt-1 text-xs text-slate-400">Tente outro status ou ajuste a busca.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  {['Código', 'Campanha', 'Cliente', 'Gerado em', 'Válido até', 'Status'].map(
                    (titulo, i) => (
                      <th
                        key={titulo}
                        className={cn(
                          'py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500',
                          i === 0 ? 'px-6' : 'px-4'
                        )}
                      >
                        {titulo}
                      </th>
                    )
                  )}
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? Array.from({ length: 4 }, (_, i) => <LinhaCarregando key={i} />)
                  : pageData.map((v) => (
                      <tr
                        key={v.id}
                        className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30"
                      >
                        <td className="px-6 py-4 font-mono text-sm font-semibold text-slate-800">
                          {v.codigo}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">{v.campanha_nome}</td>
                        <td className="px-4 py-4">
                          <p className="text-sm text-slate-700">{v.cliente.nome}</p>
                          <p className="text-xs text-slate-400">{formatarCpf(v.cliente.cpf)}</p>
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">
                          {formatDateOnly(v.data_geracao)}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">
                          {v.data_validade ? formatDateOnly(v.data_validade) : 'Sem prazo'}
                        </td>
                        <td className="px-4 py-4">
                          <StatusVoucherBadge status={v.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            to={`/vouchers/${encodeURIComponent(v.codigo)}`}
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

        {!isLoading && !isError && filtrados.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/40 px-6 py-4">
            <p className="text-xs text-slate-500">
              Exibindo {primeiro}–{ultimo} de {filtrados.length}{' '}
              {filtrados.length === 1 ? 'voucher' : 'vouchers'}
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
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-all',
                      p === page ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-200'
                    )}
                  >
                    {p}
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
      </div>

      <p className="text-xs text-slate-400">
        Dados demonstrativos — a lista ainda não vem do backend.
      </p>
    </div>
  )
}
