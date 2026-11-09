import { useState } from 'react'
import { Search } from 'lucide-react'
import { inputClass } from '@/components/common/form'
import { formatCurrency, cn } from '@/lib/utils'
import { useBuscarProdutos } from '../hooks/useProdutos'
import type { Produto } from '../types'

interface ProdutoAutocompleteProps {
  onSelecionar: (produto: Produto) => void
}

/** F18: busca de produtos (B20) sobre o catálogo semeado (B32) — ver nota de MOCK no service. */
export function ProdutoAutocomplete({ onSelecionar }: ProdutoAutocompleteProps) {
  const [termo, setTermo] = useState('')
  const [aberto, setAberto] = useState(false)
  const { data: resultados = [], isFetching } = useBuscarProdutos(termo)

  return (
    <div className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          className={cn(inputClass, 'pl-9')}
          placeholder="Buscar produto por nome ou código"
          value={termo}
          onFocus={() => setAberto(true)}
          // Delay pra permitir o onMouseDown da opção disparar antes do blur fechar a lista.
          onBlur={() => setTimeout(() => setAberto(false), 150)}
          onChange={(e) => {
            setTermo(e.target.value)
            setAberto(true)
          }}
        />
      </div>

      {aberto && (
        <div className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
          {isFetching ? (
            <p className="px-3 py-2 text-sm text-slate-400">Buscando…</p>
          ) : resultados.length === 0 ? (
            <p className="px-3 py-2 text-sm text-slate-400">Nenhum produto encontrado.</p>
          ) : (
            resultados.map((produto) => (
              <button
                key={produto.id}
                type="button"
                onMouseDown={() => {
                  onSelecionar(produto)
                  setTermo('')
                  setAberto(false)
                }}
                className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-blue-50"
              >
                <span className="truncate">
                  <span className="font-medium text-slate-900">{produto.nome}</span>{' '}
                  <span className="text-slate-400">— {produto.codigo}</span>
                </span>
                <span className="flex-shrink-0 font-medium text-slate-900">
                  {formatCurrency(produto.preco)}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
