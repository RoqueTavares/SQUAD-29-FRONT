import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useCanais } from '@/hooks/useCadastros'
import { cn, formatCurrency, formatDateOnly } from '@/lib/utils'
import type { RestricoesVoucher } from '../types'

function Linha({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 text-xs">
      <dt className="text-slate-500">{rotulo}</dt>
      <dd className="text-right font-medium text-slate-700">{children}</dd>
    </div>
  )
}

/** Detalhe expansível do cartão de "Meus Vouchers" com as restrições de uso (F21). */
export function RestricoesVoucherDetalhe({ restricoes }: { restricoes: RestricoesVoucher }) {
  const [aberto, setAberto] = useState(false)
  const { data: canais = [] } = useCanais()

  const nomesCanais = restricoes.canal_ids.map(
    (id) => canais.find((canal) => canal.id === id)?.nome ?? `Canal ${id}`
  )
  const {
    valor_minimo: valorMinimo,
    limite_uso_cliente: limite,
    data_inicio_validade: inicio,
    data_fim_validade: fim,
  } = restricoes

  return (
    <div className="mt-3 border-t border-slate-100 pt-3">
      <button
        type="button"
        onClick={() => setAberto((valor) => !valor)}
        aria-expanded={aberto}
        className="flex w-full items-center justify-between gap-2 text-xs font-medium text-blue-600 hover:text-blue-700"
      >
        Restrições de uso
        <ChevronDown size={14} className={cn('transition-transform', aberto && 'rotate-180')} />
      </button>

      {aberto && (
        <dl className="mt-3 space-y-2">
          <Linha rotulo="Compra mínima">{valorMinimo ? formatCurrency(valorMinimo) : 'Sem mínimo'}</Linha>
          <Linha rotulo="Limite por cliente">
            {limite ? `${limite} ${limite === 1 ? 'utilização' : 'utilizações'}` : 'Sem limite'}
          </Linha>
          <Linha rotulo="Canais permitidos">
            {nomesCanais.length > 0 ? nomesCanais.join(', ') : 'Todos os canais'}
          </Linha>
          <Linha rotulo="Período de uso">
            {inicio && fim
              ? `${formatDateOnly(inicio)} até ${formatDateOnly(fim)}`
              : inicio
                ? `A partir de ${formatDateOnly(inicio)}`
                : fim
                  ? `Até ${formatDateOnly(fim)}`
                  : 'Sem período definido'}
          </Linha>
        </dl>
      )}
    </div>
  )
}
