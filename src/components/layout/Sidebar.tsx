import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Megaphone, CheckSquare, Ticket, ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/campanhas', label: 'Campanhas', icon: Megaphone },
  { to: '/aprovacao', label: 'Aprovacao', icon: CheckSquare },
  { to: '/vouchers', label: 'Vouchers', icon: Ticket },
  { to: '/vendas/nova', label: 'Nova Venda', icon: ShoppingCart },
]

export default function Sidebar() {
  return (
    <aside className="flex w-56 flex-col border-r bg-card px-3 py-4">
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
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground hover:bg-accent hover:text-accent-foreground'
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
