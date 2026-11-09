import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Search, XCircle, Ban, Ticket } from 'lucide-react'
import { useToast } from '@/components/common/ToastProvider'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Card, InfoGrid } from '@/components/common/Card'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { btnPrimary, btnSmallDanger, inputClass } from '@/components/common/form'
import { usePermissao } from '@/features/auth/usePermissao'
import { PERMISSOES } from '@/features/auth/perfis'
import { getErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDate, formatDateOnly } from '@/lib/utils'
import { tomStatusVoucher } from '@/lib/status'
import {
  buscarVoucherPorCodigo,
  cancelarVoucher,
  type VoucherDetalheResponse,
} from '../services/vouchers.service'

function descreverBeneficio(campanha: VoucherDetalheResponse['campanha']): string {
  if (campanha.valorBeneficio == null) return campanha.tipoBeneficio
  const valor =
    campanha.unidadeValor === 'PERCENTUAL'
      ? `${campanha.valorBeneficio}%`
      : formatCurrency(campanha.valorBeneficio)
  return `${campanha.tipoBeneficio} — ${valor}`
}

export default function VouchersPage() {
  const { showToast } = useToast()
  const podeCancelar = usePermissao().can(PERMISSOES.vouchersCancelar)
  const [busca, setBusca] = useState('')
  const [voucher, setVoucher] = useState<VoucherDetalheResponse | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [erroBusca, setErroBusca] = useState('')
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false)

  async function pesquisar(e: FormEvent) {
    e.preventDefault()
    const codigo = busca.trim().toUpperCase()
    if (!codigo) return
    setErroBusca('')
    setVoucher(null)
    setBuscando(true)
    try {
      setVoucher(await buscarVoucherPorCodigo(codigo))
    } catch (err) {
      setErroBusca(getErrorMessage(err, 'Voucher não encontrado.'))
    } finally {
      setBuscando(false)
    }
  }

  const cancelar = useMutation({
    mutationFn: (codigo: string) => cancelarVoucher(codigo),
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
    <div className="space-y-6">
      <PageHeader title="Vouchers" description="Consulte e gerencie vouchers pelo código." />

      <Card>
        <form onSubmit={pesquisar} className="flex flex-wrap gap-3">
          <div className="relative min-w-60 flex-1">
            <Search
              size={15}
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              aria-label="Código do voucher"
              placeholder="Digite o código do voucher (ex.: DEMO-DESC10)"
              maxLength={50}
              value={busca}
              onChange={(e) => setBusca(e.target.value.toUpperCase())}
              className={`${inputClass} pl-9 font-mono`}
            />
          </div>
          <button type="submit" disabled={buscando || !busca.trim()} className={btnPrimary}>
            {buscando ? 'Buscando…' : 'Buscar'}
          </button>
        </form>

        {erroBusca && (
          <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-red-600">
            <XCircle size={15} aria-hidden="true" />
            {erroBusca}
          </p>
        )}
      </Card>

      {voucher ? (
        <Card flush>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-lg font-bold text-slate-900">{voucher.codigo}</span>
              <StatusBadge tom={tomStatusVoucher(voucher.status)}>{voucher.status}</StatusBadge>
            </div>
            {podeCancelar && voucher.status === 'Disponível' && (
              <button type="button" onClick={() => setConfirmandoCancelamento(true)} className={btnSmallDanger}>
                <Ban size={13} aria-hidden="true" />
                Cancelar voucher
              </button>
            )}
          </div>

          <InfoGrid
            items={[
              { label: 'Cliente (ID)', value: <span className="font-mono text-xs">{voucher.clienteId}</span> },
              { label: 'Gerado em', value: formatDate(voucher.dataGeracao) },
              { label: 'Válido até', value: formatDate(voucher.dataValidade) },
              { label: 'Utilizado em', value: formatDate(voucher.dataUtilizacao) },
              { label: 'Campanha', value: voucher.campanha.nome },
              { label: 'Benefício', value: descreverBeneficio(voucher.campanha) },
            ]}
          />

          <div className="border-t border-slate-100 px-6 py-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Campanha de origem
            </p>
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-sm font-semibold text-slate-800">{voucher.campanha.nome}</p>
              {voucher.campanha.descricao && (
                <p className="mt-0.5 text-xs text-slate-500">{voucher.campanha.descricao}</p>
              )}
              <p className="mt-2 text-xs text-slate-500">
                Vigência: {formatDateOnly(voucher.campanha.dataInicio)} a{' '}
                {formatDateOnly(voucher.campanha.dataFim)}
              </p>
            </div>
          </div>

          {voucher.restricoes && (
            <div className="border-t border-slate-100 px-6 py-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Restrições</p>
              <ul className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600">
                {voucher.restricoes.valorMinimo != null && (
                  <li>Valor mínimo: {formatCurrency(voucher.restricoes.valorMinimo)}</li>
                )}
                {voucher.restricoes.limiteUsoCliente != null && (
                  <li>Limite por cliente: {voucher.restricoes.limiteUsoCliente}</li>
                )}
                {voucher.restricoes.dataInicioValidade && (
                  <li>Válido a partir de: {formatDateOnly(voucher.restricoes.dataInicioValidade)}</li>
                )}
                {voucher.restricoes.dataFimValidade && (
                  <li>Válido até: {formatDateOnly(voucher.restricoes.dataFimValidade)}</li>
                )}
              </ul>
            </div>
          )}
        </Card>
      ) : (
        !erroBusca &&
        !buscando && (
          <EmptyState
            bordered
            icon={Ticket}
            title="Nenhum voucher consultado"
            description="Digite o código acima e pressione Buscar."
          />
        )
      )}

      <ConfirmDialog
        open={confirmandoCancelamento}
        title="Cancelar voucher"
        message={`Tem certeza que deseja cancelar o voucher "${voucher?.codigo}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Cancelar voucher"
        danger
        loading={cancelar.isPending}
        onConfirm={() => voucher && cancelar.mutate(voucher.codigo)}
        onCancel={() => setConfirmandoCancelamento(false)}
      />
    </div>
  )
}
