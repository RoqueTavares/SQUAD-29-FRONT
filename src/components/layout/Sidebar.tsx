import { NavLink } from 'react-router-dom'
import { LogOut, Ticket, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthContext } from '@/context/AuthContext'
import { useAppContext } from '@/context/AppContext'
import { papelDe } from '@/features/auth/perfis'
import { iniciais, menuDoPapel, type ContadorMenu } from './navegacao'

interface SidebarProps {
  aberta: boolean
  onFechar: () => void
}

function linkClassName(isActive: boolean) {
  return cn(
    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-[#155DFC] text-white shadow-sm' : 'text-[#475569] hover:bg-[#EEF4FF] hover:text-[#155DFC]'
  )
}

export default function Sidebar({ aberta, onFechar }: SidebarProps) {
  const { usuario, logout } = useAuthContext()
  const { campanhas, solicitacoes } = useAppContext()

  if (!usuario) return null

  const contadores: Record<ContadorMenu, number> = {
    campanhas: campanhas.length,
    solicitacoes: solicitacoes.length,
  }

  return (
    <>
      {aberta && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onFechar}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-60 flex-shrink-0 flex-col border-r border-blue-100 bg-white px-3 py-4 transition-transform lg:static lg:translate-x-0',
          aberta ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="mb-6 flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#155DFC]">
              <Ticket className="h-5 w-5 text-white" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-[#0F172A]">VouchEngine</p>
              <p className="text-[11px] text-[#64748B]">Terminal de Campanhas</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="rounded-md p-1 text-[#475569] hover:bg-slate-100 lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-5 overflow-y-auto" aria-label="Menu principal">
          {menuDoPapel(papelDe(usuario)).map((secao, i) => (
            <div key={secao.titulo ?? i} className="flex flex-col gap-1">
              {secao.titulo && (
                <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {secao.titulo}
                </p>
              )}
              {secao.itens.map(({ to, label, icon: Icon, end, contador }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onFechar}
                  className={({ isActive }) => linkClassName(isActive)}
                >
                  {({ isActive }) => (
                    <>
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <span className="flex-1 truncate">{label}</span>
                      {contador && (
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                            isActive ? 'bg-white/20 text-white' : 'bg-[#EEF4FF] text-[#155DFC]'
                          )}
                        >
                          {contadores[contador]}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="mt-4 flex items-center gap-2 rounded-lg border border-blue-100 bg-[#F8FAFF] p-2">
          <NavLink
            to="/perfil"
            onClick={onFechar}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md p-1 hover:bg-[#EEF4FF]"
            title="Meu perfil"
          >
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#CBE1FF] text-xs font-semibold text-[#155DFC]">
              {iniciais(usuario.nome)}
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-[#0F172A]">{usuario.nome}</span>
              <span className="truncate text-xs text-[#475569]">{usuario.perfil}</span>
            </div>
          </NavLink>
          <button
            type="button"
            onClick={logout}
            className="rounded-md p-2 text-[#475569] transition-colors hover:bg-red-50 hover:text-red-600"
            aria-label="Sair"
            title="Sair"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </>
  )
}
