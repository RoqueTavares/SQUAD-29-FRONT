import type { FormEvent, ReactNode } from 'react'
import { Filter } from 'lucide-react'

interface FilterBarProps {
  onApply: () => void
  onClear: () => void
  showClear: boolean
  children: ReactNode
}

export function FilterBar({ onApply, onClear, showClear, children }: FilterBarProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onApply()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-3">
        {children}

        <button
          type="submit"
          className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-700"
        >
          <Filter size={14} />
          Aplicar filtros
        </button>

        <button
          type="button"
          onClick={onClear}
          disabled={!showClear}
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-slate-500"
        >
          Limpar filtros
        </button>
      </div>
    </form>
  )
}
