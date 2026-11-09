import { useMemo } from 'react'
import type { PermissaoCatalogo } from '../types'

interface MatrizPermissoesProps {
  catalogo: PermissaoCatalogo[]
  valor: string[]
  onChange: (valor: string[]) => void
  /** Permissões que o usuário logado pode conceder; as demais ficam desabilitadas. */
  concedidas: string[]
  somenteLeitura?: boolean
}

export function MatrizPermissoes({ catalogo, valor, onChange, concedidas, somenteLeitura = false }: MatrizPermissoesProps) {
  const grupos = useMemo(() => {
    const mapa = new Map<string, PermissaoCatalogo[]>()
    catalogo.forEach((p) => mapa.set(p.grupo, [...(mapa.get(p.grupo) ?? []), p]))
    return [...mapa.entries()]
  }, [catalogo])

  const selecionadas = new Set(valor)
  const podeMarcar = (codigo: string) => !somenteLeitura && concedidas.includes(codigo)

  const alternar = (codigo: string) => {
    const proximo = new Set(selecionadas)
    if (proximo.has(codigo)) proximo.delete(codigo)
    else proximo.add(codigo)
    onChange([...proximo])
  }

  const alternarGrupo = (itens: PermissaoCatalogo[]) => {
    const marcaveis = itens.filter((p) => podeMarcar(p.codigo))
    const todasMarcadas = marcaveis.every((p) => selecionadas.has(p.codigo))
    const proximo = new Set(selecionadas)
    marcaveis.forEach((p) => (todasMarcadas ? proximo.delete(p.codigo) : proximo.add(p.codigo)))
    onChange([...proximo])
  }

  return (
    <div className="space-y-3">
      {grupos.map(([grupo, itens]) => {
        const marcaveis = itens.filter((p) => podeMarcar(p.codigo))
        const todasMarcadas = marcaveis.length > 0 && marcaveis.every((p) => selecionadas.has(p.codigo))

        return (
          <fieldset key={grupo} className="rounded-xl border border-slate-200">
            <legend className="sr-only">{grupo}</legend>
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{grupo}</p>
              {marcaveis.length > 1 && (
                <button
                  type="button"
                  onClick={() => alternarGrupo(itens)}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  {todasMarcadas ? 'Desmarcar todas' : 'Marcar todas'}
                </button>
              )}
            </div>
            <ul className="divide-y divide-slate-50">
              {itens.map((p) => {
                const habilitada = podeMarcar(p.codigo)
                return (
                  <li key={p.codigo}>
                    <label
                      className={`flex items-start gap-3 px-4 py-2.5 ${
                        habilitada ? 'cursor-pointer hover:bg-blue-50/30' : 'cursor-not-allowed opacity-60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selecionadas.has(p.codigo)}
                        disabled={!habilitada}
                        onChange={() => alternar(p.codigo)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm text-slate-700">{p.descricao}</span>
                        <span className="block font-mono text-[11px] text-slate-400">{p.codigo}</span>
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </fieldset>
        )
      })}
    </div>
  )
}
