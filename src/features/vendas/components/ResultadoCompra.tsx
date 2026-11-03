import { useEffect, useRef } from 'react'
import { CircleCheck, Plus, TriangleAlert } from 'lucide-react'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { CartaoVoucher } from '@/features/vouchers/components/CartaoVoucher'
import { mensagemDoMotivo } from '@/features/vouchers/motivos'
import type { TransacaoCompra } from '../types'

interface ResultadoCompraProps {
  compra: TransacaoCompra
  clienteNome: string
  onNovaVenda: () => void
}

function LinhaResumo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-slate-500">{rotulo}</span>
      <span className="text-slate-800">{children}</span>
    </div>
  )
}

export function ResultadoCompra({ compra, clienteNome, onNovaVenda }: ResultadoCompraProps) {
  const { voucher, vouchers_gerados: vouchersGerados } = compra
  const topo = useRef<HTMLDivElement>(null)

  // Com carrinho grande, o operador finaliza lá embaixo: o resultado precisa abrir do começo.
  useEffect(() => {
    topo.current?.scrollIntoView({ block: 'start' })
  }, [])

  return (
    <div ref={topo} className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Resultado da compra</h1>
        <p className="mt-1 text-sm text-slate-500">Confira como a venda foi registrada.</p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-green-800">
        <CircleCheck className="mt-0.5 h-5 w-5 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold">Compra registrada</p>
          <p className="mt-0.5 text-sm text-green-700">
            {clienteNome} · {formatDateTime(compra.data_transacao)}
          </p>
        </div>
      </div>

      {voucher && !voucher.aceito && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-900"
        >
          <TriangleAlert className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500" />
          <div>
            <p className="text-sm font-semibold">
              O voucher <span className="font-mono">{voucher.codigo}</span> foi rejeitado
            </p>
            <ul className="mt-1 space-y-0.5 text-sm">
              {voucher.motivos.map((motivo) => (
                <li key={motivo.codigo}>{mensagemDoMotivo(motivo)}</li>
              ))}
            </ul>
            <p className="mt-2 text-sm font-medium">A compra continua registrada, sem o desconto.</p>
          </div>
        </div>
      )}

      <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-800">Resumo</h2>
        <LinhaResumo rotulo="Transação">
          <span className="font-mono">{compra.id}</span>
        </LinhaResumo>
        <LinhaResumo rotulo="Valor total">{formatCurrency(compra.valor_total)}</LinhaResumo>
        {voucher?.aceito && (
          <>
            <LinhaResumo rotulo="Voucher usado">
              <span className="font-mono">{voucher.codigo}</span>
            </LinhaResumo>
            <LinhaResumo rotulo="Desconto">
              <span className="text-green-700">− {formatCurrency(compra.desconto)}</span>
            </LinhaResumo>
          </>
        )}
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
          <span className="text-sm font-semibold text-slate-800">Valor final</span>
          <span className="text-lg font-bold text-slate-900">{formatCurrency(compra.valor_final)}</span>
        </div>
      </section>

      {vouchersGerados.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-800">
            {vouchersGerados.length === 1
              ? 'Esta compra gerou um voucher novo'
              : 'Esta compra gerou vouchers novos'}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {vouchersGerados.map((gerado) => (
              <CartaoVoucher key={gerado.id} {...gerado} />
            ))}
          </div>
        </section>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNovaVenda}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700"
        >
          <Plus size={15} />
          Nova venda
        </button>
      </div>
    </div>
  )
}
