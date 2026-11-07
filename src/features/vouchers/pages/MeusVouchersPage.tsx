import { useEffect, useState } from 'react'
import { IdCard, Ticket } from 'lucide-react'
import { useAuthContext } from '@/context/AuthContext'
import { useClienteIdentificado } from '@/context/ClienteIdentificadoContext'
import { temPapel } from '@/features/auth/perfis'
import { getErrorMessage } from '@/lib/api-error'
import { formatarCpf } from '@/lib/cpf'
import { cn } from '@/lib/utils'
import { CartaoVoucher } from '../components/CartaoVoucher'
import { RestricoesVoucherDetalhe } from '../components/RestricoesVoucherDetalhe'
import { useMeusVouchers } from '../hooks/useVouchers'
import type { StatusVoucher } from '../types'

const PAGE_SIZE = 4

const ABAS: Array<{ status?: StatusVoucher; rotulo: string }> = [
  { rotulo: 'Todos' },
  { status: 'Disponível', rotulo: 'Disponíveis' },
  { status: 'Utilizado', rotulo: 'Utilizados' },
  { status: 'Expirado', rotulo: 'Expirados' },
  { status: 'Cancelado', rotulo: 'Cancelados' },
]

function CartaoCarregando() {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
      <div className="h-7 w-1/3 animate-pulse rounded bg-slate-100" />
      <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
    </div>
  )
}

// Na área interna, os vouchers são do cliente identificado por CPF (F17). No Portal do Cliente,
// são os do próprio usuário logado.
export default function MeusVouchersPage() {
  const { usuario } = useAuthContext()
  const { cliente, abrirModal } = useClienteIdentificado()
  const portalDoCliente = temPapel(usuario, 'cliente')
  const clienteId = portalDoCliente ? usuario?.id : cliente?.id

  const [status, setStatus] = useState<StatusVoucher | undefined>()
  const [page, setPage] = useState(1)

  // Trocar de cliente volta para a primeira página, com todos os vouchers.
  useEffect(() => {
    setStatus(undefined)
    setPage(1)
  }, [clienteId])

  const { data, isLoading, isError, error, refetch } = useMeusVouchers(clienteId, {
    status,
    page,
    pageSize: PAGE_SIZE,
  })

  if (!clienteId) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-10 text-center">
          <IdCard className="h-10 w-10 text-amber-500" />
          <div>
            <p className="text-sm font-semibold text-amber-900">Nenhum cliente identificado</p>
            <p className="mt-1 text-sm text-amber-700">Identifique o cliente pelo CPF para ver os vouchers dele.</p>
          </div>
          <button
            type="button"
            onClick={abrirModal}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Identificar cliente
          </button>
        </div>
      </div>
    )
  }

  const vouchers = data?.items ?? []
  const total = data?.total ?? 0
  const paginaAtual = data?.page ?? page
  const totalPaginas = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const primeiro = total === 0 ? 0 : (paginaAtual - 1) * PAGE_SIZE + 1
  const ultimo = Math.min(paginaAtual * PAGE_SIZE, total)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Meus Vouchers</h1>
          <p className="mt-1 text-sm text-slate-500">
            {cliente && !portalDoCliente
              ? `Vouchers de ${cliente.nome} — ${formatarCpf(cliente.cpf)}`
              : 'Gerencie e utilize seus vouchers disponíveis.'}
          </p>
        </div>
        {!portalDoCliente && (
          <button
            type="button"
            onClick={abrirModal}
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Trocar cliente
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por status">
        {ABAS.map((aba) => (
          <button
            key={aba.rotulo}
            type="button"
            aria-pressed={status === aba.status}
            onClick={() => {
              setStatus(aba.status)
              setPage(1)
            }}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
              status === aba.status
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-600'
            )}
          >
            {aba.rotulo}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2" aria-busy="true">
          {Array.from({ length: 2 }, (_, i) => (
            <CartaoCarregando key={i} />
          ))}
        </div>
      ) : isError ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
          <p className="text-sm font-semibold text-red-800">Não foi possível carregar os vouchers</p>
          <p className="mt-1 text-sm text-red-700">{getErrorMessage(error)}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            Tentar novamente
          </button>
        </div>
      ) : vouchers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-sm">
          <Ticket size={36} className="mx-auto mb-3 text-slate-300" />
          <p className="text-sm font-medium text-slate-500">
            {status ? 'Nenhum voucher com este status' : 'Nenhum voucher por aqui ainda'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {status
              ? 'Escolha outro status para ver os demais vouchers.'
              : 'Os vouchers aparecem aqui quando uma compra atende aos critérios de uma campanha.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            {vouchers.map((voucher) => (
              <CartaoVoucher key={voucher.id} {...voucher}>
                {voucher.restricoes && <RestricoesVoucherDetalhe restricoes={voucher.restricoes} />}
              </CartaoVoucher>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              Exibindo {primeiro}–{ultimo} de {total} {total === 1 ? 'voucher' : 'vouchers'}
            </p>
            {totalPaginas > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPage(paginaAtual - 1)}
                  disabled={paginaAtual === 1}
                  aria-label="Página anterior"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  ‹
                </button>
                {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((numero) => (
                  <button
                    key={numero}
                    type="button"
                    onClick={() => setPage(numero)}
                    aria-current={numero === paginaAtual ? 'page' : undefined}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-all',
                      numero === paginaAtual ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-white'
                    )}
                  >
                    {numero}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPage(paginaAtual + 1)}
                  disabled={paginaAtual === totalPaginas}
                  aria-label="Próxima página"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  ›
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
