import { useState } from 'react'
import { History, Search, Ticket } from 'lucide-react'
import { useCanais } from '@/hooks/useCadastros'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { inputClass } from '@/components/common/form'
import { useHistoricoVoucher, useVoucherPorCodigo } from '../hooks/useVouchers'

const CORES_STATUS: Record<string, string> = {
  Disponível: 'bg-blue-100 text-blue-700',
  Utilizado: 'bg-green-100 text-green-700',
  Expirado: 'bg-slate-200 text-slate-600',
  Cancelado: 'bg-red-100 text-red-700',
}

function BadgeStatus({ status }: { status: string }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${CORES_STATUS[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {status}
    </span>
  )
}

export default function VouchersPage() {
  const [codigoBusca, setCodigoBusca] = useState('')
  const [codigoConsultado, setCodigoConsultado] = useState('')
  const { data: canais = [] } = useCanais()
  const { data: voucher, isFetching, isFetched } = useVoucherPorCodigo(codigoConsultado)
  const { data: historico = [] } = useHistoricoVoucher(codigoConsultado)

  const nomeCanal = (id: string) => canais.find((c) => c.id === id)?.nome ?? id

  const onBuscar = (e: React.FormEvent) => {
    e.preventDefault()
    setCodigoConsultado(codigoBusca.trim())
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Vouchers</h1>
        <p className="mt-1 text-sm text-slate-500">
          Consulte o status, as restrições e o histórico de um voucher pelo código.
        </p>
      </div>

      <form onSubmit={onBuscar} className="flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <input
          className={inputClass}
          placeholder="Ex: VCH-APROVADO"
          value={codigoBusca}
          onChange={(e) => setCodigoBusca(e.target.value)}
        />
        <button
          type="submit"
          disabled={!codigoBusca.trim()}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Search size={15} />
          Buscar
        </button>
      </form>

      {isFetching && <p className="text-sm text-slate-400">Buscando…</p>}

      {!isFetching && isFetched && !voucher && (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 px-6 py-8 text-center">
          <p className="text-sm text-slate-400">Nenhum voucher encontrado com esse código.</p>
        </div>
      )}

      {voucher && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Ticket className="h-4 w-4 text-slate-400" />
                <span className="font-mono text-sm font-semibold text-slate-800">{voucher.codigo}</span>
              </div>
              <BadgeStatus status={voucher.status} />
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-400">Campanha de origem</dt>
                <dd className="text-slate-700">{voucher.campanha.nome}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Gerado em</dt>
                <dd className="text-slate-700">{formatDateTime(voucher.data_geracao)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Válido até</dt>
                <dd className="text-slate-700">
                  {voucher.data_validade ? formatDateTime(voucher.data_validade) : 'Sem validade definida'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Utilizado em</dt>
                <dd className="text-slate-700">
                  {voucher.data_utilizacao ? formatDateTime(voucher.data_utilizacao) : '—'}
                </dd>
              </div>
            </dl>

            {voucher.restricoes && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-400">Restrições</p>
                <ul className="mt-2 space-y-1 text-sm text-slate-600">
                  {voucher.restricoes.valor_minimo != null && (
                    <li>Valor mínimo de compra: {formatCurrency(voucher.restricoes.valor_minimo)}</li>
                  )}
                  {voucher.restricoes.limite_uso_cliente != null && (
                    <li>Limite de uso por cliente: {voucher.restricoes.limite_uso_cliente}</li>
                  )}
                  {voucher.restricoes.canal_ids.length > 0 && (
                    <li>Canais permitidos: {voucher.restricoes.canal_ids.map(nomeCanal).join(', ')}</li>
                  )}
                  {voucher.restricoes.valor_minimo == null &&
                    voucher.restricoes.limite_uso_cliente == null &&
                    voucher.restricoes.canal_ids.length === 0 && <li>Sem restrições específicas.</li>}
                </ul>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <History className="h-4 w-4 text-slate-400" />
              Histórico
            </p>
            {historico.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">Nenhuma mudança de status registrada ainda.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {historico.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 border-b border-slate-50 pb-2 last:border-0">
                    <span>
                      {item.status_anterior} → <span className="font-medium text-slate-800">{item.status_novo}</span>
                    </span>
                    <span className="text-xs text-slate-400">{formatDateTime(item.data_alteracao)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
