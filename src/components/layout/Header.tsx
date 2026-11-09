import ThemeToggle from '@/components/common/ThemeToggle'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useBreadcrumb } from '@/router/breadcrumb'

interface HeaderProps {
  onAbrirMenu: () => void
}

export default function Header({ onAbrirMenu }: HeaderProps) {
  const trilha = useBreadcrumb()

  return (
    <header className="flex h-16 flex-shrink-0 items-center gap-3 border-b border-blue-100 bg-white/80 px-4 backdrop-blur lg:px-6">
      <button
        type="button"
        onClick={onAbrirMenu}
        className="rounded-md p-2 text-[#475569] hover:bg-slate-100 lg:hidden"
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
                    <Link to={item.to} className="text-[#64748B] hover:text-[#155DFC]">
                      {item.label}
                    </Link>
                  ) : (
                    <span className={ultimo ? 'font-semibold text-[#0F172A]' : 'text-[#64748B]'}>
                      {item.label}
                    </span>
                  )}
                </li>
              </Fragment>
            )
          })}
        </ol>
      </nav>
      <ThemeToggle />
    </header>
  )
}
