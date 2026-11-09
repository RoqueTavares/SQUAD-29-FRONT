import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, Outlet } from 'react-router-dom'
import { LogOut, Ticket, User } from 'lucide-react'
import { useAuthContext } from '@/context/AuthContext'
import { useSessaoExpirada } from '@/lib/sessao'
import { iniciais } from './navegacao'
import ThemeToggle from '@/components/common/ThemeToggle'

// Layout do Portal do Cliente (Figma: "Portal do Cliente - Meus Vouchers"): só cabeçalho, sem sidebar.
export default function ClienteLayout() {
  const { usuario, logout } = useAuthContext()
  const [menuAberto, setMenuAberto] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  useSessaoExpirada(logout)

  useEffect(() => {
    if (!menuAberto) return
    const aoClicarFora = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuAberto(false)
    }
    document.addEventListener('mousedown', aoClicarFora)
    return () => document.removeEventListener('mousedown', aoClicarFora)
  }, [menuAberto])

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-[#CBE1FF]">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 lg:px-8">
          <Link to="/meus-vouchers" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
              <Ticket className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold text-[#0F172A]">VouchEngine</span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuAberto((v) => !v)}
                className="flex items-center gap-3 rounded-full py-1 pl-3 pr-1 hover:bg-slate-50"
                aria-haspopup="menu"
                aria-expanded={menuAberto}
              >
                <span className="hidden text-sm text-[#94A3B8] sm:inline">Olá, {usuario.nome}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563EB] text-xs font-semibold text-white">
                  {iniciais(usuario.nome)}
                </span>
              </button>

              {menuAberto && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                >
                  <Link
                    to="/minha-conta"
                    role="menuitem"
                    onClick={() => setMenuAberto(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-[#94A3B8] hover:bg-slate-50"
                  >
                    <User className="h-4 w-4" />
                    Minha conta
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={logout}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#94A3B8] hover:bg-red-50 hover:text-red-600"
                  >
                    <LogOut className="h-4 w-4" />
                    Sair
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
