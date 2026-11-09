import {
  LayoutGrid,
  Megaphone,
  Users,
  Ticket,
  ShoppingCart,
  Store,
  Layers,
  Radio,
  Gift,
  ShieldCheck,
  History,
  type LucideIcon,
} from 'lucide-react'
import type { PapelUsuario, Usuario } from '@/types'
import { PERMISSOES, papelDe, temPermissao } from '@/features/auth/perfis'

export type ContadorMenu = 'campanhas' | 'solicitacoes'

export interface ItemMenu {
  to: string
  label: string
  icon: LucideIcon
  papeis: PapelUsuario[]
  /** Permissão exigida para exibir o item; sem ela, vale só o papel. */
  permissao?: string
  end?: boolean
  contador?: ContadorMenu
}

export interface SecaoMenu {
  titulo?: string
  itens: ItemMenu[]
}

// Menu da área interna. Cada item só aparece para os papéis em `papeis` e para quem tem a
// `permissao` (as rotas correspondentes também são protegidas em router/index.tsx).
export const MENU_INTERNO: SecaoMenu[] = [
  {
    itens: [
      { to: '/', label: 'Painel', icon: LayoutGrid, papeis: ['admin', 'gestor'], end: true },
      {
        to: '/campanhas',
        label: 'Campanhas',
        icon: Megaphone,
        papeis: ['admin', 'gestor'],
        permissao: PERMISSOES.campanhasVer,
        contador: 'campanhas',
      },
      {
        to: '/aprovacao',
        label: 'Fila de Aprovação',
        icon: Users,
        papeis: ['admin', 'gestor'],
        permissao: PERMISSOES.campanhasAprovar,
        contador: 'solicitacoes',
      },
    ],
  },
  {
    titulo: 'Operação',
    itens: [
      {
        to: '/vouchers',
        label: 'Vouchers',
        icon: Ticket,
        papeis: ['admin', 'gestor'],
        permissao: PERMISSOES.vouchersVer,
      },
      {
        to: '/vendas/nova',
        label: 'Nova Venda',
        icon: ShoppingCart,
        papeis: ['admin', 'gestor'],
        permissao: PERMISSOES.vendasRegistrar,
      },
      {
        to: '/historico-operacoes',
        label: 'Histórico de operações',
        icon: History,
        papeis: ['admin', 'gestor'],
        permissao: PERMISSOES.logsVer,
      },
    ],
  },
  {
    titulo: 'Cadastros',
    itens: [
      {
        to: '/grupos-lojas',
        label: 'Grupos de Lojas',
        icon: Layers,
        papeis: ['admin', 'gestor'],
        permissao: PERMISSOES.lojasGerenciar,
      },
      { to: '/lojas', label: 'Lojas', icon: Store, papeis: ['admin', 'gestor'], permissao: PERMISSOES.lojasGerenciar },
      { to: '/canais', label: 'Canais', icon: Radio, papeis: ['admin', 'gestor'], permissao: PERMISSOES.canaisGerenciar },
      {
        to: '/tipos-beneficio',
        label: 'Tipos de Benefício',
        icon: Gift,
        papeis: ['admin', 'gestor'],
        permissao: PERMISSOES.tiposGerenciar,
      },
    ],
  },
  {
    titulo: 'Configurações',
    itens: [
      {
        to: '/configuracoes/usuarios',
        label: 'Usuários e Permissões',
        icon: ShieldCheck,
        papeis: ['admin', 'gestor'],
        permissao: PERMISSOES.usuariosGerenciar,
      },
    ],
  },
]

export function menuDoUsuario(usuario: Usuario): SecaoMenu[] {
  const papel = papelDe(usuario)
  return MENU_INTERNO.map((secao) => ({
    ...secao,
    itens: secao.itens.filter(
      (item) => item.papeis.includes(papel) && (!item.permissao || temPermissao(usuario, item.permissao))
    ),
  })).filter((secao) => secao.itens.length > 0)
}

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/)
  const primeira = partes[0]?.[0] ?? ''
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : ''
  return (primeira + ultima).toUpperCase()
}
