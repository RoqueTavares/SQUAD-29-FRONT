import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Bell, IdCard, Menu, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import ThemeToggle from '@/components/common/ThemeToggle'
import { useBreadcrumb } from '@/router/breadcrumb'
import { useClienteIdentificado } from '@/context/ClienteIdentificadoContext'

interface HeaderProps {
  onAbrirMenu: () => void
}

export default function Header({ onAbrirMenu }: HeaderProps) {
  const trilha = useBreadcrumb()
  const { cliente, abrirModal } = useClienteIdentificado()

  return (
    <header className="flex h-16 flex-shrink-0 items-center gap-3 border-b border-blue-100 bg-white/80 px-4 backdrop-blur lg:px-6">
      <button
        type="button"
        onClick={onAbrirMenu}
        className="rounded-md p-2 text-[#94A3B8] hover:bg-slate-100 lg:hidden"
        aria-label="Abrir menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-2 truncate text-sm">
          {trilha.map((item, i) => {
            const ultimo = i === trilha.length - 1
            return (
              <Fragment key={`${item.label}-${i}`}>
                {i > 0 && <li className="text-slate-300">/</li>}
                <li className="truncate">
                  {item.to && !ultimo ? (
                    <Link to={item.to} className="text-[#94A3B8] hover:text-[#2563EB]">
                      {item.label}
                    </Link>
                  ) : (
                    <span className={ultimo ? 'font-semibold text-[#0F172A]' : 'text-[#94A3B8]'}>
                      {item.label}
                    </span>
                  )}
                </li>
              </Fragment>
            )
          })}
        </ol>
      </nav>

      <div className="relative hidden md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          placeholder="Buscar parâmetros..."
          aria-label="Buscar"
          className="w-56 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />
      </div>

      {/* F17/F18: cliente identificado por CPF, guardado no ClienteIdentificadoContext. Fica
          verde quando já tem alguém identificado; clicar sempre abre o modal (identificar/trocar). */}
      <button
        type="button"
        onClick={abrirModal}
        aria-label={cliente ? `Cliente identificado: ${cliente.nome}` : 'Identificar cliente'}
        title={cliente ? `Cliente identificado: ${cliente.nome}` : 'Identificar cliente'}
        className={cn(
          'rounded-lg border p-2 transition-colors',
          cliente
            ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100'
            : 'border-slate-200 bg-white text-[#94A3B8] hover:bg-slate-50'
        )}
      >
        <IdCard className="h-4 w-4" />
      </button>

      <button
        type="button"
        className="relative rounded-lg border border-slate-200 bg-white p-2 text-[#94A3B8] hover:bg-slate-50"
        aria-label="Notificações"
      >
        <Bell className="h-4 w-4" />
      </button>
      <ThemeToggle />
    </header>
  )
}
