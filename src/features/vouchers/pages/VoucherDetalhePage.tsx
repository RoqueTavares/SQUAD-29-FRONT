import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  Megaphone,
  User,
  XCircle,
} from 'lucide-react'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { useToast } from '@/components/common/ToastProvider'
import { useAppContext } from '@/context/AppContext'
import { useCliente } from '@/features/clientes/hooks/useClientes'
import { getErrorMessage } from '@/lib/api-error'
import { formatarCpf } from '@/lib/cpf'
import { cn, formatCurrency, formatDateOnly, formatDateTime } from '@/lib/utils'
import { useCancelarVoucher, useHistoricoVoucher, useVoucherPorCodigo } from '../hooks/useVouchers'
import { ErroVoucher } from '../services/vouchers.service'
import { estiloStatusVoucher, StatusVoucherBadge } from '../status'
import type { CampanhaOrigemVoucher, VoucherHistoricoEntrada } from '../types'

function tituloEvento(evento: VoucherHistoricoEntrada) {
  if (evento.status_anterior === null) return 'Voucher gerado'
  return `${evento.status_anterior} → ${evento.status_novo}`
}

function beneficio(campanha: CampanhaOrigemVoucher) {
  if (campanha.valor_beneficio == null) return campanha.tipo_beneficio
  return campanha.unidade_valor === 'Percentual'
    ? `${campanha.valor_beneficio}% de desconto`
    : `${formatCurrency(campanha.valor_beneficio)} de desconto`
}

function Data({
  icone: Icone,
  rotulo,
  valor,
}: {
  icone: typeof CalendarPlus
  rotulo: string
  valor: string
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icone size={16} />
      </span>
      <div>
        <p className="text-xs text-slate-500">{rotulo}</p>
        <p className="text-sm font-medium text-slate-800">{valor}</p>
      </div>
    </div>
  )
}

export default function VoucherDetalhePage() {
  const navigate = useNavigate()
  const { codigo = '' } = useParams<{ codigo: string }>()
  const { showToast } = useToast()
  const { vouchers: vouchersDoPainel, atualizarVoucher } = useAppContext()
  const { data: voucher, isLoading, isError, error } = useVoucherPorCodigo(codigo)
  const { data: historicoBruto = [] } = useHistoricoVoucher(codigo)
  const { data: cliente } = useCliente(voucher?.cliente_id)
  const cancelar = useCancelarVoucher()
  const [confirmacaoAberta, setConfirmacaoAberta] = useState(false)

  const voltar = (
    <button
      onClick={() => navigate('/vouchers')}
      className="mb-4 flex items-center gap-2 text-sm text-slate-600 transition-colors hover:text-slate-800"
    >
      <ArrowLeft className="h-4 w-4" />
      Voltar para vouchers
    </button>
  )

  if (isLoading) {
    return <p className="py-16 text-center text-sm text-slate-400">Carregando voucher…</p>
  }

  if (isError || !voucher) {
    return (
      <div>
        {voltar}
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-sm">
          <p className="text-lg font-medium text-slate-800">
            {isError ? 'Não foi possível carregar o voucher' : 'Voucher não encontrado'}
          </p>
          {isError && <p className="mt-1 text-sm text-red-500">{getErrorMessage(error)}</p>}
        </div>
      </div>
    )
  }

  const handleCancelar = async () => {
    try {
      await cancelar.mutateAsync(voucher)
      // O painel (DashboardPage) ainda conta os vouchers do AppContext.
      const doPainel = vouchersDoPainel.find((v) => v.codigo === voucher.codigo)
      if (doPainel) atualizarVoucher(doPainel.id, { status: 'Cancelado' })
      showToast('Voucher cancelado com sucesso.')
    } catch (erro) {
      if (erro instanceof ErroVoucher && erro.status === 409) {
        showToast(
          'Este voucher deixou de estar disponível e não pode mais ser cancelado. Atualize os dados para confirmar a situação.',
          'error'
        )
      } else {
        showToast(
          getErrorMessage(erro, 'Não foi possível cancelar o voucher. Tente novamente.'),
          'error'
        )
      }
    } finally {
      setConfirmacaoAberta(false)
    }
  }

  // A API não garante a ordem do histórico; a linha do tempo sempre vai do mais antigo ao mais novo.
  // Compara o instante, não o texto: "…00Z" e "…00.000-03:00" não ordenam certo como string.
  const historico = [...historicoBruto].sort(
    (a, b) => Date.parse(a.data_alteracao) - Date.parse(b.data_alteracao)
  )

  return (
    <div className="space-y-4">
      <div>
        {voltar}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-mono text-2xl font-bold text-slate-900">{voucher.codigo}</h1>
            <p className="mt-1 text-sm text-slate-500">
              Voucher da campanha {voucher.campanha.nome}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusVoucherBadge status={voucher.status} />
            {voucher.status === 'Disponível' && (
              <button
                type="button"
                onClick={() => setConfirmacaoAberta(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
              >
                <XCircle className="h-4 w-4" />
                Cancelar voucher
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Megaphone size={15} className="text-slate-400" />
            Campanha
          </h2>
          <Link
            to={`/campanhas/${voucher.campanha.id}`}
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            {voucher.campanha.nome}
          </Link>
          <p className="mt-1 text-sm text-slate-500">Benefício: {beneficio(voucher.campanha)}</p>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <User size={15} className="text-slate-400" />
            Cliente
          </h2>
          {cliente ? (
            <>
              <p className="text-sm font-medium text-slate-800">{cliente.nome}</p>
              <p className="mt-1 text-sm text-slate-500">CPF {formatarCpf(cliente.cpf)}</p>
            </>
          ) : (
            <p className="font-mono text-sm text-slate-500">{voucher.cliente_id}</p>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-slate-800">Datas</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Data
            icone={CalendarPlus}
            rotulo="Geração"
            valor={formatDateTime(voucher.data_geracao)}
          />
          <Data
            icone={CalendarClock}
            rotulo="Válido até"
            valor={voucher.data_validade ? formatDateOnly(voucher.data_validade) : 'Sem prazo'}
          />
          <Data
            icone={CalendarCheck}
            rotulo="Utilização"
            valor={
              voucher.data_utilizacao ? formatDateTime(voucher.data_utilizacao) : 'Não utilizado'
            }
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-slate-800">Linha do tempo</h2>
        {historico.length === 0 ? (
          <p className="text-sm text-slate-400">Nenhuma mudança de status registrada.</p>
        ) : (
          <ol className="relative space-y-5 border-l border-slate-200 pl-6">
            {historico.map((evento) => (
              <li key={evento.id} className="relative">
                <span
                  className={cn(
                    'absolute -left-[31px] top-1 h-3 w-3 rounded-full ring-4 ring-white',
                    estiloStatusVoucher(evento.status_novo).ponto
                  )}
                />
                <p className="text-sm font-semibold text-slate-800">{tituloEvento(evento)}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {formatDateTime(evento.data_alteracao)} · {evento.responsavel ?? 'Sistema'}
                </p>
                {evento.observacao && (
                  <p className="mt-1 text-sm text-slate-600">{evento.observacao}</p>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      <p className="text-xs text-slate-400">
        Dados demonstrativos — o detalhe ainda não vem do backend.
      </p>

      <ConfirmDialog
        open={confirmacaoAberta}
        title="Cancelar voucher"
        message={`Tem certeza de que deseja cancelar o voucher ${voucher.codigo}? Essa ação não poderá ser desfeita.`}
        confirmLabel="Sim, cancelar"
        danger
        loading={cancelar.isPending}
        onConfirm={handleCancelar}
        onCancel={() => setConfirmacaoAberta(false)}
      />
    </div>
  )
}
