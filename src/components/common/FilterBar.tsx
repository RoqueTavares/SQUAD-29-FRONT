import type { FormEvent, ReactNode } from 'react'
import { Filter } from 'lucide-react'
import { btnPrimary, btnSecondary } from './form'

interface FilterBarProps {
  /** Quando omitido, os filtros são aplicados em tempo real e o botão "Aplicar" não é exibido. */
  onApply?: () => void
  onClear: () => void
  showClear: boolean
  children: ReactNode
}

export function FilterBar({ onApply, onClear, showClear, children }: FilterBarProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onApply?.()
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-3">
        {children}

        {onApply && (
          <button type="submit" className={btnPrimary}>
            <Filter size={14} aria-hidden="true" />
            Aplicar filtros
          </button>
        )}

        {showClear && (
          <button type="button" onClick={onClear} className={btnSecondary}>
            Limpar filtros
          </button>
        )}
      </div>
    </form>
  )
}
