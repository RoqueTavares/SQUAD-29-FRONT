export type Tom = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'muted'

const ESTILOS: Record<Tom, { caixa: string; ponto: string }> = {
  success: { caixa: 'border-green-200 bg-green-50 text-green-700', ponto: 'bg-green-500' },
  warning: { caixa: 'border-amber-200 bg-amber-50 text-amber-700', ponto: 'bg-amber-400' },
  danger: { caixa: 'border-red-200 bg-red-50 text-red-700', ponto: 'bg-red-500' },
  info: { caixa: 'border-blue-200 bg-blue-50 text-blue-700', ponto: 'bg-blue-500' },
  neutral: { caixa: 'border-slate-200 bg-slate-100 text-slate-600', ponto: 'bg-slate-400' },
  muted: { caixa: 'border-slate-200 bg-slate-50 text-slate-400', ponto: 'bg-slate-300' },
}

export function StatusBadge({ tom, children }: { tom: Tom; children: React.ReactNode }) {
  const estilo = ESTILOS[tom]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${estilo.caixa}`}
    >
      <span className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${estilo.ponto}`} aria-hidden="true" />
      {children}
    </span>
  )
}
