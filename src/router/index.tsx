import { createBrowserRouter } from 'react-router-dom'
import MainLayout from '@/components/layout/MainLayout'
import ClienteLayout from '@/components/layout/ClienteLayout'
import DashboardPage from '@/pages/DashboardPage'
import PerfilPage from '@/pages/PerfilPage'
import { AcessoNegadoPage, ErroRotaPage, NaoEncontradoPage } from '@/pages/StatusPage'
import CampanhasPage from '@/features/campanhas/pages/CampanhasPage'
import NovaCampanhaPage from '@/features/campanhas/pages/NovaCampanhaPage'
import DetalhesCampanhaPage from '@/features/campanhas/pages/DetalhesCampanhaPage'
import DesempenhoCampanhaPage from '@/features/campanhas/pages/DesempenhoCampanhaPage'
import AprovacaoPage from '@/features/aprovacao/pages/AprovacaoPage'
import DetalheSolicitacaoPage from '@/features/aprovacao/pages/DetalheSolicitacaoPage'
import VouchersPage from '@/features/vouchers/pages/VouchersPage'
import VoucherDetalhePage from '@/features/vouchers/pages/VoucherDetalhePage'
import MeusVouchersPage from '@/features/vouchers/pages/MeusVouchersPage'
import NovaTransacaoPage from '@/features/vendas/pages/NovaTransacaoPage'
import LoginPage from '@/features/auth/pages/LoginPage'
import LojasPage from '@/features/lojas/pages/LojasPage'
import BandeirasPage from '@/features/bandeiras/pages/BandeirasPage'
import CanaisPage from '@/features/canais/pages/CanaisPage'
import TiposBeneficioPage from '@/features/tipos-beneficio/pages/TiposBeneficioPage'
import HistoricoOperacoesPage from '@/features/operacoes/pages/HistoricoOperacoesPage'
import { exigirAutenticacao, exigirPapel, exigirVisitante } from './guards'
import type { Breadcrumb } from './breadcrumb'

// `handle.breadcrumb` alimenta o caminho exibido no topo do layout interno (Header).
const trilha = (...itens: Breadcrumb[]) => ({ breadcrumb: itens })
const CAMPANHAS: Breadcrumb = { label: 'Campanhas', to: '/campanhas' }
const APROVACAO: Breadcrumb = { label: 'Fila de Aprovação', to: '/aprovacao' }
const CADASTROS: Breadcrumb = { label: 'Cadastros' }

export const router = createBrowserRouter([
  {
    errorElement: <ErroRotaPage />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
        loader: exigirVisitante,
      },
      {
        path: '/acesso-negado',
        element: <AcessoNegadoPage />,
        loader: exigirAutenticacao,
      },
      {
        // Área interna (Administrador e Gestor)
        path: '/',
        element: <MainLayout />,
        loader: exigirPapel('admin', 'gestor'),
        children: [
          {
            index: true,
            element: <DashboardPage />,
            handle: trilha(CAMPANHAS, { label: 'Console de Visão Geral' }),
          },
          { path: 'campanhas', element: <CampanhasPage />, handle: trilha(CAMPANHAS) },
          {
            path: 'campanhas/nova',
            element: <NovaCampanhaPage />,
            handle: trilha(CAMPANHAS, { label: 'Nova Campanha' }),
          },
          {
            path: 'campanhas/:id',
            element: <DetalhesCampanhaPage />,
            handle: trilha(CAMPANHAS, { label: 'Detalhes' }),
          },
          {
            path: 'campanhas/:id/desempenho',
            element: <DesempenhoCampanhaPage />,
            handle: trilha(CAMPANHAS, { label: 'Detalhes' }, { label: 'Desempenho' }),
          },
          {
            path: 'historico-operacoes',
            element: <HistoricoOperacoesPage />,
            loader: exigirPapel('admin'),
            handle: trilha({ label: 'Histórico de operações' }),
          },
          {
            // Aprovar/rejeitar campanha é exclusivo do Gestor (docs/CONTEXTO_SISTEMA.md do
            // SQUAD-29-BACK, US002: "Apenas gestores podem aprovar ou rejeitar solicitações").
            path: 'aprovacao',
            element: <AprovacaoPage />,
            loader: exigirPapel('gestor'),
            handle: trilha(APROVACAO),
          },
          {
            path: 'aprovacao/:id',
            element: <DetalheSolicitacaoPage />,
            loader: exigirPapel('gestor'),
            handle: trilha(APROVACAO, { label: 'Solicitação' }),
          },
          { path: 'vouchers', element: <VouchersPage />, handle: trilha({ label: 'Vouchers' }) },
          {
            // Pelo código, como GET /vouchers/{codigo} na API.
            path: 'vouchers/:codigo',
            element: <VoucherDetalhePage />,
            handle: trilha({ label: 'Vouchers', to: '/vouchers' }, { label: 'Detalhe' }),
          },
          {
            // Vouchers do cliente identificado por CPF. A API só libera essa consulta para a
            // área interna; o Portal do Cliente abaixo usa a mesma tela em /meus-vouchers.
            path: 'vouchers-cliente',
            element: <MeusVouchersPage />,
            handle: trilha({ label: 'Meus Vouchers' }),
          },
          {
            path: 'vendas/nova',
            element: <NovaTransacaoPage />,
            handle: trilha({ label: 'Nova Venda' }),
          },
          {
            path: 'lojas',
            element: <LojasPage />,
            handle: trilha(CADASTROS, { label: 'Lojas' }),
          },
          {
            path: 'bandeiras',
            element: <BandeirasPage />,
            handle: trilha(CADASTROS, { label: 'Bandeiras' }),
          },
          {
            path: 'canais',
            element: <CanaisPage />,
            handle: trilha(CADASTROS, { label: 'Canais' }),
          },
          {
            path: 'tipos-beneficio',
            element: <TiposBeneficioPage />,
            handle: trilha(CADASTROS, { label: 'Tipos de Benefício' }),
          },
          { path: 'perfil', element: <PerfilPage />, handle: trilha({ label: 'Meu Perfil' }) },
        ],
      },
      {
        // Portal do Cliente
        element: <ClienteLayout />,
        loader: exigirPapel('cliente'),
        children: [
          { path: '/meus-vouchers', element: <MeusVouchersPage /> },
          { path: '/minha-conta', element: <PerfilPage /> },
        ],
      },
      { path: '*', element: <NaoEncontradoPage /> },
    ],
  },
])
