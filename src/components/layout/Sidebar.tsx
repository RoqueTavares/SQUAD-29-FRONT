import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Megaphone, CheckSquare, Ticket, ShoppingCart, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/campanhas', label: 'Campanhas', icon: Megaphone },
  { to: '/aprovacao', label: 'Aprovação', icon: CheckSquare },
  { to: '/vouchers', label: 'Vouchers', icon: Ticket },
  { to: '/vendas/nova', label: 'Nova Venda', icon: ShoppingCart },
]

export default function Sidebar() {
  return (
    <aside className="flex w-56 flex-shrink-0 flex-col border-r border-blue-200/70 bg-white/80 px-3 py-4">
      <div className="mb-6 px-2">
        <h1 className="text-lg font-bold text-primary">RSIV</h1>
        <p className="text-xs text-muted-foreground">Campanhas e Vouchers</p>
      </div>
      <nav className="flex flex-col gap-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-[#155DFC] text-white'
                  : 'text-[#475569] hover:bg-accent hover:text-accent-foreground'
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto pt-4">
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
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#0F172A]">Bruna Costa</span>
            <span className="text-xs text-[#475569]">Gerente Administrativa</span>
          </div>
        </NavLink>
      </div>
    </aside>
  )
}
