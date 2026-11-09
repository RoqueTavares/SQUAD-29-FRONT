import { AlertTriangle } from 'lucide-react'

interface ErroConsultaProps {
  message: string
  onRetry?: () => void
  retrying?: boolean
}

/** Erro de uma consulta isolada: mostra a mensagem e oferece nova tentativa sem derrubar o formulário. */
export function ErroConsulta({ message, onRetry, retrying = false }: ErroConsultaProps) {
  return (
    <div
      role="alert"
      className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600"
    >
      <AlertTriangle size={13} aria-hidden="true" className="flex-shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="font-semibold text-red-700 underline-offset-2 hover:underline disabled:opacity-50"
        >
          {retrying ? 'Tentando…' : 'Tentar novamente'}
        </button>
      )}
    </div>
  )
}
