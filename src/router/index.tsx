import { createBrowserRouter } from 'react-router-dom'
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

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'campanhas', element: <CampanhasPage /> },
      { path: 'campanhas/nova', element: <NovaCampanhaPage /> },
      { path: 'campanhas/:id', element: <DetalhesCampanhaPage /> },
      { path: 'aprovacao', element: <AprovacaoPage /> },
      { path: 'aprovacao/:id', element: <DetalheSolicitacaoPage /> },
      { path: 'vouchers', element: <VouchersPage /> },
      { path: 'vendas/nova', element: <NovaTransacaoPage /> },
      { path: 'perfil', element: <PerfilPage /> },
    ],
  },
])
