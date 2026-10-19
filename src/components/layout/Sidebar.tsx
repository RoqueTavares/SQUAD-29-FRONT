import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Megaphone,
  CheckSquare,
  Ticket,
  ShoppingCart,
  User,
  Store,
  Radio,
  Gift,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthContext } from '@/context/AuthContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/campanhas', label: 'Campanhas', icon: Megaphone },
  { to: '/aprovacao', label: 'Aprovação', icon: CheckSquare },
  { to: '/vouchers', label: 'Vouchers', icon: Ticket },
  { to: '/vendas/nova', label: 'Nova Venda', icon: ShoppingCart },
]

const navItemsCadastros = [
  { to: '/lojas', label: 'Lojas', icon: Store },
  { to: '/canais', label: 'Canais', icon: Radio },
  { to: '/tipos-beneficio', label: 'Tipos de Benefício', icon: Gift },
]

function linkClassName(isActive: boolean) {
  return cn(
    'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
    isActive ? 'bg-[#155DFC] text-white' : 'text-[#475569] hover:bg-accent hover:text-accent-foreground'
  )
}

export default function Sidebar() {
  const navigate = useNavigate()
  const { usuario, logout } = useAuthContext()

  const handleSair = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="flex w-56 flex-shrink-0 flex-col border-r border-blue-200/70 bg-white/80 px-3 py-4">
      <div className="mb-6 px-2">
        <h1 className="text-lg font-bold text-primary">RSIV</h1>
        <p className="text-xs text-muted-foreground">Campanhas e Vouchers</p>
      </div>
      <nav className="flex flex-col gap-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => linkClassName(isActive)}>
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <p className="mb-1 mt-5 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Cadastros
      </p>
      <nav className="flex flex-col gap-1">
        {navItemsCadastros.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => linkClassName(isActive)}>
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-1 pt-4">
        <NavLink
          to="/perfil"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-md px-3 py-2 transition-colors',
              isActive ? 'bg-[#155DFC] text-white' : 'hover:bg-accent'
            )
          }
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#CBE1FF]">
            <User className="h-4 w-4 text-[#155DFC]" />
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="truncate text-sm font-medium text-[#0F172A]">
              {usuario?.nome ?? 'Usuário'}
            </span>
            <span className="truncate text-xs text-[#475569]">{usuario?.perfil ?? ''}</span>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={handleSair}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[#475569] transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>
    </aside>
  )
}
