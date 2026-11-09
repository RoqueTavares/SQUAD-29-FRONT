import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  bordered?: boolean
}

export function EmptyState({ icon: Icon, title, description, bordered = false }: EmptyStateProps) {
  return (
    <div
      className={`px-6 py-16 text-center ${
        bordered ? 'rounded-2xl border border-dashed border-slate-200 bg-white' : ''
      }`}
    >
      <Icon size={36} className="mx-auto mb-3 text-slate-300" aria-hidden="true" />
      <p className="text-sm font-medium text-slate-500">{title}</p>
      {description && <p className="mt-1 text-xs text-slate-400">{description}</p>}
    </div>
  )
}

export function LoadingState({ message = 'Carregando…' }: { message?: string }) {
  return (
    <div role="status" className="px-6 py-16 text-center text-sm text-slate-400">
      {message}
    </div>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" className="px-6 py-16 text-center text-sm text-red-500">
      {message}
    </div>
  )
}
