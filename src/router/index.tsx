import { createBrowserRouter, redirect } from 'react-router-dom'
import MainLayout from '@/components/layout/MainLayout'
import DashboardPage from '@/pages/DashboardPage'
import PerfilPage from '@/pages/PerfilPage'
import CampanhasPage from '@/features/campanhas/pages/CampanhasPage'
import NovaCampanhaPage from '@/features/campanhas/pages/NovaCampanhaPage'
import DetalhesCampanhaPage from '@/features/campanhas/pages/DetalhesCampanhaPage'
import AprovacaoPage from '@/features/aprovacao/pages/AprovacaoPage'
import DetalheSolicitacaoPage from '@/features/aprovacao/pages/DetalheSolicitacaoPage'
import VouchersPage from '@/features/vouchers/pages/VouchersPage'
import NovaTransacaoPage from '@/features/vendas/pages/NovaTransacaoPage'
import LoginPage from '@/features/auth/pages/LoginPage'
import LojasPage from '@/features/lojas/pages/LojasPage'
import CanaisPage from '@/features/canais/pages/CanaisPage'
import TiposBeneficioPage from '@/features/tipos-beneficio/pages/TiposBeneficioPage'

function exigirAutenticacao() {
  if (!localStorage.getItem('token')) {
    throw redirect('/login')
  }
  return null
}

function exigirVisitante() {
  if (localStorage.getItem('token')) {
    throw redirect('/')
  }
  return null
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
    loader: exigirVisitante,
  },
  {
    path: '/',
    element: <MainLayout />,
    loader: exigirAutenticacao,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'campanhas', element: <CampanhasPage /> },
      { path: 'campanhas/nova', element: <NovaCampanhaPage /> },
      { path: 'campanhas/:id', element: <DetalhesCampanhaPage /> },
      { path: 'aprovacao', element: <AprovacaoPage /> },
      { path: 'aprovacao/:id', element: <DetalheSolicitacaoPage /> },
      { path: 'vouchers', element: <VouchersPage /> },
      { path: 'vendas/nova', element: <NovaTransacaoPage /> },
      { path: 'lojas', element: <LojasPage /> },
      { path: 'canais', element: <CanaisPage /> },
      { path: 'tipos-beneficio', element: <TiposBeneficioPage /> },
      { path: 'perfil', element: <PerfilPage /> },
    ],
  },
])
