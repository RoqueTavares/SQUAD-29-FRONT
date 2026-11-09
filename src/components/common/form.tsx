import type { LabelHTMLAttributes, ReactNode } from 'react'

export const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400'

export const selectClass = `${inputClass} appearance-none cursor-pointer`

export const textareaClass = `${inputClass} resize-none`

// Botões padronizados — use estas classes em vez de repetir a lista de utilitários em cada tela.
const botaoBase =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-50'

export const btnPrimary = `${botaoBase} bg-blue-600 text-white shadow-sm hover:bg-blue-700`
export const btnSecondary = `${botaoBase} border border-slate-200 bg-white text-slate-600 hover:bg-slate-50`
export const btnDanger = `${botaoBase} bg-red-600 text-white shadow-sm hover:bg-red-700`
export const btnSmall =
  'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-50'
export const btnSmallEdit = `${btnSmall} hover:border-blue-200 hover:text-blue-600`
export const btnSmallDanger = `${btnSmall} hover:border-red-200 hover:text-red-600`

// Tabelas padronizadas.
export const thClass = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500'
export const tdClass = 'px-4 py-4 text-sm text-slate-600'

export function FieldLabel({
  children,
  ...props
}: { children: ReactNode } & LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className="mb-1.5 block text-sm font-medium text-slate-700" {...props}>
      {children}
    </label>
  )
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="mt-1 text-xs text-red-600">
      {message}
    </p>
  )
}
