import type { ReactNode } from 'react'

interface CardProps {
  title?: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  /** Remove o padding interno (tabelas, listas que vão de ponta a ponta). */
  flush?: boolean
  className?: string
}

export function Card({ title, subtitle, action, children, flush = false, className = '' }: CardProps) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm ${className}`}
    >
      {(title || action) && (
        <header className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-sm font-semibold text-slate-800">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={flush ? '' : 'p-6'}>{children}</div>
    </section>
  )
}

export function InfoGrid({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px bg-slate-100 md:grid-cols-3">
      {items.map(({ label, value }) => (
        <div key={label} className="bg-white px-6 py-4">
          <dt className="text-xs text-slate-400">{label}</dt>
          <dd className="mt-1 break-words text-sm font-medium text-slate-800">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
