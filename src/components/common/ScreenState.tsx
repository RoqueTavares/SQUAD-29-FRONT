import type { ReactNode } from 'react'
import { AlertCircle, LoaderCircle, SearchX } from 'lucide-react'

type ScreenStateProps = {
  type: 'loading' | 'empty' | 'error'
  title: string
  description?: string
  action?: ReactNode
  onRetry?: () => void
  retrying?: boolean
}

export function ScreenState({
  type,
  title,
  description,
  action,
  onRetry,
  retrying = false,
}: ScreenStateProps) {
  const Icon = type === 'loading' ? LoaderCircle : type === 'error' ? AlertCircle : SearchX
  const role = type === 'error' ? 'alert' : 'status'
  const iconClass =
    type === 'error' ? 'text-red-500' : type === 'loading' ? 'animate-spin text-blue-600' : 'text-slate-400'

  return (
    <div
      role={role}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className="flex min-h-40 flex-col items-center justify-center px-6 py-12 text-center"
    >
      <Icon aria-hidden="true" className={`mb-3 h-8 w-8 ${iconClass}`} />
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      {description && <p className="mt-1 max-w-md text-sm leading-6 text-slate-400">{description}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
        >
          {retrying ? 'Tentando novamente…' : 'Tentar novamente'}
        </button>
      )}
      {action}
    </div>
  )
}
