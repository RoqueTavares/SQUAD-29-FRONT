import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Search, XCircle, CheckCircle2, Clock, Ban, AlertCircle } from 'lucide-react'
import { useToast } from '@/components/common/ToastProvider'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { getErrorMessage } from '@/lib/api-error'
import { formatDate, formatCurrency } from '@/lib/utils'
import { inputClass } from '@/components/common/form'
import {
  buscarVoucherPorCodigo,
  cancelarVoucher,
  type VoucherDetalheResponse,
} from '../services/vouchers.service'

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; cor: string; bg: string }> = {
  Disponível: { label: 'Disponível', icon: CheckCircle2, cor: 'text-emerald-600', bg: 'bg-emerald-50' },
  Utilizado: { label: 'Utilizado', icon: CheckCircle2, cor: 'text-blue-600', bg: 'bg-blue-50' },
  Expirado: { label: 'Expirado', icon: Clock, cor: 'text-amber-600', bg: 'bg-amber-50' },
  Cancelado: { label: 'Cancelado', icon: Ban, cor: 'text-red-600', bg: 'bg-red-50' },
}

function BadgeStatus({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, icon: AlertCircle, cor: 'text-slate-600', bg: 'bg-slate-100' }
  const Icon = cfg.icon
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cfg.bg} ${cfg.cor}`}>
      <Icon size={12} />
      {cfg.label}
    </span>
  )
}

export default function VouchersPage() {
  const { showToast } = useToast()
  const [busca, setBusca] = useState('')
  const [voucher, setVoucher] = useState<VoucherDetalheResponse | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [erroBusca, setErroBusca] = useState('')
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false)

  async function pesquisar() {
    const codigo = busca.trim().toUpperCase()
    if (!codigo) return
    setErroBusca('')
    setVoucher(null)
    setBuscando(true)
    try {
      const data = await buscarVoucherPorCodigo(codigo)
      setVoucher(data)
    } catch (err) {
      setErroBusca(getErrorMessage(err, 'Voucher não encontrado.'))
    } finally {
      setBuscando(false)
    }
  }

  const cancelarMutation = useMutation({
    mutationFn: () => cancelarVoucher(voucher!.codigo),
    onSuccess: () => {
      setVoucher((v) => (v ? { ...v, status: 'Cancelado' } : v))
      showToast('Voucher cancelado com sucesso.')
      setConfirmandoCancelamento(false)
    },
    onError: (err) => {
      showToast(getErrorMessage(err, 'Erro ao cancelar o voucher.'), 'error')
      setConfirmandoCancelamento(false)
    },
  })

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Vouchers</h1>
          <p className="mt-1 text-sm text-slate-500">Consulte e gerencie vouchers pelo código.</p>
        </div>
      </div>

      {/* Busca */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="p-6">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Digite o código do voucher (ex.: RSIV-ABCD1234)"
                value={busca}
                onChange={(e) => setBusca(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && pesquisar()}
                className={`${inputClass} pl-9 font-mono`}
              />
            </div>
            <button
              type="button"
              onClick={pesquisar}
              disabled={buscando}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 disabled:opacity-50"
            >
              {buscando ? 'Buscando…' : 'Buscar'}
            </button>
          </div>

          {erroBusca && (
            <div className="mt-3 flex items-center gap-2 text-sm text-red-600">
              <XCircle size={15} />
              {erroBusca}
            </div>
          )}
        </div>
      </div>

      {/* Resultado */}
      {voucher && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-lg font-bold text-slate-900">{voucher.codigo}</span>
              <BadgeStatus status={voucher.status} />
            </div>
            {voucher.status === 'Disponível' && (
              <button
                type="button"
                onClick={() => setConfirmandoCancelamento(true)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-red-200 hover:text-red-600"
              >
                <Ban size={13} />
                Cancelar voucher
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-px bg-slate-100 md:grid-cols-3">
            {[
              { label: 'Cliente ID', value: voucher.cliente_id },
              { label: 'Gerado em', value: formatDate(voucher.data_geracao) },
              { label: 'Válido até', value: voucher.data_validade ? formatDate(voucher.data_validade) : '—' },
              { label: 'Utilizado em', value: voucher.data_utilizacao ? formatDate(voucher.data_utilizacao) : '—' },
              { label: 'Campanha', value: voucher.campanha.nome },
              { label: 'Benefício', value: voucher.campanha.tipo_beneficio },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white px-6 py-4">
                <p className="text-xs text-slate-400">{label}</p>
                <p className="mt-1 text-sm font-medium text-slate-800 break-all">{value}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 px-6 py-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Campanha de origem</p>
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-sm font-semibold text-slate-800">{voucher.campanha.nome}</p>
              {voucher.campanha.descricao && (
                <p className="mt-0.5 text-xs text-slate-500">{voucher.campanha.descricao}</p>
              )}
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                <span>Início: {formatDate(voucher.campanha.data_inicio)}</span>
                <span>Fim: {formatDate(voucher.campanha.data_fim)}</span>
                {voucher.campanha.valor_beneficio != null && (
                  <span>
                    Benefício:{' '}
                    {voucher.campanha.unidade_valor === 'PERCENTUAL'
                      ? `${voucher.campanha.valor_beneficio}%`
                      : formatCurrency(voucher.campanha.valor_beneficio)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {voucher.restricoes && (
            <div className="border-t border-slate-100 px-6 py-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Restrições</p>
              <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                {voucher.restricoes.valor_minimo != null && (
                  <span>Valor mínimo: {formatCurrency(voucher.restricoes.valor_minimo)}</span>
                )}
                {voucher.restricoes.limite_uso_cliente != null && (
                  <span>Limite por cliente: {voucher.restricoes.limite_uso_cliente}</span>
                )}
                {voucher.restricoes.data_inicio_validade && (
                  <span>Válido a partir: {formatDate(voucher.restricoes.data_inicio_validade)}</span>
                )}
                {voucher.restricoes.data_fim_validade && (
                  <span>Válido até: {formatDate(voucher.restricoes.data_fim_validade)}</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {!voucher && !erroBusca && !buscando && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <Search size={36} className="mx-auto mb-3 text-slate-300" />
          <p className="text-sm font-medium text-slate-400">Nenhum voucher consultado</p>
          <p className="mt-1 text-xs text-slate-400">Digite o código acima e pressione Buscar.</p>
        </div>
      )}

      <ConfirmDialog
        open={confirmandoCancelamento}
        title="Cancelar voucher"
        message={`Tem certeza que deseja cancelar o voucher "${voucher?.codigo}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Cancelar voucher"
        danger
        loading={cancelarMutation.isPending}
        onConfirm={() => cancelarMutation.mutate()}
        onCancel={() => setConfirmandoCancelamento(false)}
      />
    </div>
  )
}
