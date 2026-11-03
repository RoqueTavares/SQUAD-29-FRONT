import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Ticket, XCircle } from 'lucide-react'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { useToast } from '@/components/common/ToastProvider'
import { useAppContext } from '@/context/AppContext'
import { getErrorMessage } from '@/lib/api-error'
import { cancelarVoucher, ErroVoucher } from '../services/vouchers.service'

export default function DetalheVoucherPage() {
  const navigate = useNavigate()
  const { id = '' } = useParams<{ id: string }>()
  const { vouchers, atualizarVoucher } = useAppContext()
  const { showToast } = useToast()
  const [confirmacaoAberta, setConfirmacaoAberta] = useState(false)
  const [cancelando, setCancelando] = useState(false)
  const voucher = vouchers.find((item) => item.id === id)

  if (!voucher) {
    return (
      <div className="flex min-h-full items-center justify-center p-8">
        <div className="text-center">
          <p className="text-lg font-medium text-slate-900">Voucher não encontrado</p>
          <button
            type="button"
            onClick={() => navigate('/vouchers')}
            className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Voltar para vouchers
          </button>
        </div>
      </div>
    )
  }

  const handleCancelar = async () => {
    setCancelando(true)
    try {
      const atualizado = await cancelarVoucher(voucher)
      atualizarVoucher(voucher.id, { status: atualizado.status })
      setConfirmacaoAberta(false)
      showToast('Voucher cancelado com sucesso.')
    } catch (error) {
      setConfirmacaoAberta(false)
      if (error instanceof ErroVoucher && error.status === 409) {
        showToast(
          'Este voucher deixou de estar disponível e não pode mais ser cancelado. Atualize os dados para confirmar a situação.',
          'error'
        )
      } else {
        showToast(getErrorMessage(error, 'Não foi possível cancelar o voucher. Tente novamente.'), 'error')
      }
    } finally {
      setCancelando(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate('/vouchers')}
        className="mb-5 flex items-center gap-2 text-sm text-slate-900 transition-colors hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para vouchers
      </button>

      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Ticket className="h-7 w-7" />
          </span>
          <div>
            <p className="text-sm text-slate-400">Detalhe do voucher</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{voucher.codigo}</h1>
          </div>
        </div>
        {voucher.status === 'Disponível' && (
          <button
            type="button"
            onClick={() => setConfirmacaoAberta(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            <XCircle className="h-4 w-4" />
            Cancelar voucher
          </button>
        )}
      </header>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Informações</h2>
        <dl className="mt-4 divide-y divide-slate-100">
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
            <dt className="text-sm text-slate-400">Código</dt>
            <dd className="text-sm font-medium text-slate-900">{voucher.codigo}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
            <dt className="text-sm text-slate-400">Cliente</dt>
            <dd className="text-sm font-medium text-slate-900">{voucher.usuario}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
            <dt className="text-sm text-slate-400">Campanha</dt>
            <dd className="text-sm font-medium text-slate-900">{voucher.campanha}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
            <dt className="text-sm text-slate-400">Data de geração</dt>
            <dd className="text-sm font-medium text-slate-900">{voucher.data}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
            <dt className="text-sm text-slate-400">Status</dt>
            <dd className="text-sm font-semibold text-slate-900">{voucher.status}</dd>
          </div>
        </dl>
      </section>

      <ConfirmDialog
        open={confirmacaoAberta}
        title="Cancelar voucher"
        message={`Tem certeza de que deseja cancelar o voucher ${voucher.codigo}? Essa ação não poderá ser desfeita.`}
        confirmLabel="Sim, cancelar"
        danger
        loading={cancelando}
        onConfirm={handleCancelar}
        onCancel={() => setConfirmacaoAberta(false)}
      />
    </div>
  )
}
