import { useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuthContext } from '@/context/AuthContext'
import { useSessaoExpirada } from '@/lib/sessao'
import { IdentificarClienteModal } from '@/features/clientes/components/IdentificarClienteModal'
import Sidebar from './Sidebar'
import Header from './Header'

export default function MainLayout() {
  const { isAuthenticated, logout } = useAuthContext()
  const [menuAberto, setMenuAberto] = useState(false)
  useSessaoExpirada(logout)

  // Sessão encerrada enquanto a tela estava aberta (botão Sair ou 401 da API).
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#CBE1FF]">
      <Sidebar aberta={menuAberto} onFechar={() => setMenuAberto(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onAbrirMenu={() => setMenuAberto(true)} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
      {/* Fora do <header> de propósito: o header tem `backdrop-blur`, que cria um containing
          block novo em CSS e faria o `position: fixed` do modal ficar preso na área do header
          em vez de centralizar na tela inteira. */}
      <IdentificarClienteModal />
    </div>
  )
}
