interface PaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

const botao =
  'flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-30'

function janela(page: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const paginas = new Set([1, total, page - 1, page, page + 1])
  const ordenadas = [...paginas].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const saida: (number | '…')[] = []
  ordenadas.forEach((p, i) => {
    if (i > 0 && p - ordenadas[i - 1] > 1) saida.push('…')
    saida.push(p)
  })
  return saida
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav
      aria-label="Paginação"
      className="flex items-center justify-between border-t border-slate-100 bg-slate-50/40 px-6 py-4"
    >
      <p className="text-xs text-slate-500">
        Página {page} de {totalPages}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Página anterior"
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className={`${botao} text-slate-500 hover:bg-slate-200`}
        >
          ‹
        </button>
        {janela(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="px-1 text-xs text-slate-400">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === page ? 'page' : undefined}
              onClick={() => onChange(p)}
              className={`${botao} ${p === page ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
            >
              {p}
            </button>
          )
        )}
        <button
          type="button"
          aria-label="Próxima página"
          onClick={() => onChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className={`${botao} text-slate-500 hover:bg-slate-200`}
        >
          ›
        </button>
      </div>
    </nav>
  )
}
