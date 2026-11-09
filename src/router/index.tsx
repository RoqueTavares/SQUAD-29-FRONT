import { createBrowserRouter } from 'react-router-dom'
import MainLayout from '@/components/layout/MainLayout'
import ClienteLayout from '@/components/layout/ClienteLayout'
import DashboardPage from '@/pages/DashboardPage'
import PerfilPage from '@/pages/PerfilPage'
import { AcessoNegadoPage, ErroRotaPage, NaoEncontradoPage } from '@/pages/StatusPage'
import CampanhasPage from '@/features/campanhas/pages/CampanhasPage'
import NovaCampanhaPage from '@/features/campanhas/pages/NovaCampanhaPage'
import DetalhesCampanhaPage from '@/features/campanhas/pages/DetalhesCampanhaPage'
import AprovacaoPage from '@/features/aprovacao/pages/AprovacaoPage'
import DetalheSolicitacaoPage from '@/features/aprovacao/pages/DetalheSolicitacaoPage'
import VouchersPage from '@/features/vouchers/pages/VouchersPage'
import MeusVouchersPage from '@/features/vouchers/pages/MeusVouchersPage'
import NovaTransacaoPage from '@/features/vendas/pages/NovaTransacaoPage'
import LoginPage from '@/features/auth/pages/LoginPage'
import LojasPage from '@/features/lojas/pages/LojasPage'
import GruposLojasPage from '@/features/grupos-lojas/pages/GruposLojasPage'
import CanaisPage from '@/features/canais/pages/CanaisPage'
import TiposBeneficioPage from '@/features/tipos-beneficio/pages/TiposBeneficioPage'
import DesempenhoCampanhaPage from '@/features/campanhas/pages/DesempenhoCampanhaPage'
import HistoricoOperacoesPage from '@/features/operacoes/pages/HistoricoOperacoesPage'
import UsuariosPage from '@/features/usuarios/pages/UsuariosPage'
import { PERMISSOES } from '@/features/auth/perfis'
import { exigirAutenticacao, exigirPapel, exigirPermissao, exigirVisitante } from './guards'
import type { Breadcrumb } from './breadcrumb'

// `handle.breadcrumb` alimenta o caminho exibido no topo do layout interno (Header).
const trilha = (...itens: Breadcrumb[]) => ({ breadcrumb: itens })
const CAMPANHAS: Breadcrumb = { label: 'Campanhas', to: '/campanhas' }
const APROVACAO: Breadcrumb = { label: 'Fila de Aprovação', to: '/aprovacao' }
const CADASTROS: Breadcrumb = { label: 'Cadastros' }
const CONFIGURACOES: Breadcrumb = { label: 'Configurações' }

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
          {
            path: 'campanhas',
            element: <CampanhasPage />,
            loader: exigirPermissao(PERMISSOES.campanhasVer),
            handle: trilha(CAMPANHAS),
          },
          {
            path: 'campanhas/nova',
            loader: exigirPermissao(PERMISSOES.campanhasCriar),
            element: <NovaCampanhaPage />,
            handle: trilha(CAMPANHAS, { label: 'Nova Campanha' }),
          },
          {
            path: 'campanhas/:id',
            loader: exigirPermissao(PERMISSOES.campanhasVer),
            element: <DetalhesCampanhaPage />,
            handle: trilha(CAMPANHAS, { label: 'Detalhes' }),
          },
          {
            path: 'campanhas/:id/desempenho',
            loader: exigirPermissao(PERMISSOES.campanhasVer),
            element: <DesempenhoCampanhaPage />,
            handle: trilha(CAMPANHAS, { label: 'Desempenho' }),
          },
          {
            path: 'historico-operacoes',
            loader: exigirPermissao(PERMISSOES.logsVer),
            element: <HistoricoOperacoesPage />,
            handle: trilha({ label: 'Histórico de operações' }),
          },
          {
            path: 'aprovacao',
            element: <AprovacaoPage />,
            loader: exigirPermissao(PERMISSOES.campanhasAprovar),
            handle: trilha(APROVACAO),
          },
          {
            path: 'aprovacao/:id',
            loader: exigirPermissao(PERMISSOES.campanhasAprovar),
            element: <DetalheSolicitacaoPage />,
            handle: trilha(APROVACAO, { label: 'Solicitação' }),
          },
          {
            path: 'vouchers',
            element: <VouchersPage />,
            loader: exigirPermissao(PERMISSOES.vouchersVer),
            handle: trilha({ label: 'Vouchers' }),
          },
          {
            path: 'vendas/nova',
            loader: exigirPermissao(PERMISSOES.vendasRegistrar),
            element: <NovaTransacaoPage />,
            handle: trilha({ label: 'Nova Venda' }),
          },
          {
            path: 'grupos-lojas',
            loader: exigirPermissao(PERMISSOES.lojasGerenciar),
            element: <GruposLojasPage />,
            handle: trilha(CADASTROS, { label: 'Grupos de Lojas' }),
          },
          {
            path: 'lojas',
            loader: exigirPermissao(PERMISSOES.lojasGerenciar),
            element: <LojasPage />,
            handle: trilha(CADASTROS, { label: 'Lojas' }),
          },
          {
            path: 'canais',
            loader: exigirPermissao(PERMISSOES.canaisGerenciar),
            element: <CanaisPage />,
            handle: trilha(CADASTROS, { label: 'Canais' }),
          },
          {
            path: 'tipos-beneficio',
            loader: exigirPermissao(PERMISSOES.tiposGerenciar),
            element: <TiposBeneficioPage />,
            handle: trilha(CADASTROS, { label: 'Tipos de Benefício' }),
          },
          {
            path: 'configuracoes/usuarios',
            element: <UsuariosPage />,
            loader: exigirPermissao(PERMISSOES.usuariosGerenciar),
            handle: trilha(CONFIGURACOES, { label: 'Usuários e Permissões' }),
          },
          { path: 'perfil', element: <PerfilPage />, handle: trilha({ label: 'Meu Perfil' }) },
        ],
      },
      {
        // Portal do Cliente
        element: <ClienteLayout />,
        loader: exigirPapel('cliente'),
        children: [
          {
            path: '/meus-vouchers',
            loader: exigirPermissao(PERMISSOES.meusVouchersVer),
            element: <MeusVouchersPage />,
          },
          { path: '/minha-conta', element: <PerfilPage /> },
        ],
      },
      { path: '*', element: <NaoEncontradoPage /> },
    ],
  },
])
