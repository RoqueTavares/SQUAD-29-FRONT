import type { ReactNode } from 'react'
import { useToast } from '@/components/common/ToastProvider'
import { cn, formatDateOnly } from '@/lib/utils'
import { StatusVoucherBadge } from '../status'
import type { StatusVoucher } from '../types'

interface CartaoVoucherProps {
  codigo: string
  status: StatusVoucher
  campanha_nome: string
  beneficio: string
  data_fim_validade: string | null
  /** Conteúdo extra no fim do cartão (ex.: restrições de uso em "Meus Vouchers"). */
  children?: ReactNode
}

function copiarSemClipboardApi(texto: string) {
  const campo = document.createElement('textarea')
  campo.value = texto
  campo.style.position = 'fixed'
  campo.style.opacity = '0'
  document.body.appendChild(campo)
  campo.select()
  const copiou = document.execCommand('copy')
  campo.remove()
  return copiou
}

// Cartão do voucher, no visual da tela "Portal do Cliente - Meus Vouchers" do Figma.
export function CartaoVoucher({
  codigo,
  status,
  campanha_nome,
  beneficio,
  data_fim_validade,
  children,
}: CartaoVoucherProps) {
  const { showToast } = useToast()
  // Só o voucher que ainda pode ser usado fica em destaque.
  const disponivel = status === 'Disponivel'

  const copiarCodigo = async () => {
    try {
      await navigator.clipboard.writeText(codigo)
      showToast('Código copiado.')
    } catch {
      // A API de clipboard é bloqueada em alguns ambientes (ex.: acesso por HTTP fora do localhost).
      if (copiarSemClipboardApi(codigo)) showToast('Código copiado.')
      else showToast('Não foi possível copiar o código.', 'error')
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className={cn('h-1.5', disponivel ? 'bg-blue-600' : 'bg-slate-300')} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm text-slate-500">{campanha_nome}</p>
          <StatusVoucherBadge status={status} />
        </div>
        <p className={cn('mt-2 text-2xl font-bold', disponivel ? 'text-blue-600' : 'text-slate-400')}>{beneficio}</p>

        <div className="mt-3 border-t border-dashed border-slate-200" />

        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5">
          <span className="font-mono text-sm font-semibold tracking-wider text-slate-800">{codigo}</span>
          <button
            type="button"
            onClick={() => void copiarCodigo()}
            className="rounded-md bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-200"
          >
            Copiar
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          {data_fim_validade ? `Válido até ${formatDateOnly(data_fim_validade)}` : 'Sem data de validade'}
        </p>

        {children}
      </div>
    </article>
  )
}
