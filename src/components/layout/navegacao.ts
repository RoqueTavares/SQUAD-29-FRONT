import {
  LayoutGrid,
  Megaphone,
  Users,
  Ticket,
  ShoppingCart,
  Store,
  Flag,
  Radio,
  Gift,
  WalletCards,
  History,
  type LucideIcon,
} from 'lucide-react'
import type { PapelUsuario } from '@/types'

export type ContadorMenu = 'campanhas' | 'solicitacoes'

export interface ItemMenu {
  to: string
  label: string
  icon: LucideIcon
  papeis: PapelUsuario[]
  end?: boolean
  contador?: ContadorMenu
}

export interface SecaoMenu {
  titulo?: string
  itens: ItemMenu[]
}

// Menu da área interna. Os três primeiros itens seguem o protótipo do Figma; as demais seções
// mantêm as telas já existentes no projeto. Cada item só aparece para os perfis em `papeis`
// (as rotas correspondentes também são protegidas em router/index.tsx).
export const MENU_INTERNO: SecaoMenu[] = [
  {
    itens: [
      { to: '/', label: 'Painel', icon: LayoutGrid, papeis: ['admin', 'gestor'], end: true },
      {
        to: '/campanhas',
        label: 'Campanhas',
        icon: Megaphone,
        papeis: ['admin', 'gestor'],
        contador: 'campanhas',
      },
      {
        // Exclusivo do Gestor (ver US002 em docs/CONTEXTO_SISTEMA.md do SQUAD-29-BACK).
        to: '/aprovacao',
        label: 'Fila de Aprovação',
        icon: Users,
        papeis: ['gestor'],
        contador: 'solicitacoes',
      },
    ],
  },
  {
    titulo: 'Operação',
    itens: [
      { to: '/vouchers', label: 'Vouchers', icon: Ticket, papeis: ['admin', 'gestor'] },
      { to: '/vouchers-cliente', label: 'Meus Vouchers', icon: WalletCards, papeis: ['admin', 'gestor'] },
      { to: '/vendas/nova', label: 'Nova Venda', icon: ShoppingCart, papeis: ['admin', 'gestor'] },
    ],
  },
  {
    titulo: 'Cadastros',
    itens: [
      { to: '/lojas', label: 'Lojas', icon: Store, papeis: ['admin', 'gestor'] },
      { to: '/bandeiras', label: 'Bandeiras', icon: Flag, papeis: ['admin', 'gestor'] },
      { to: '/canais', label: 'Canais', icon: Radio, papeis: ['admin', 'gestor'] },
      { to: '/tipos-beneficio', label: 'Tipos de Benefício', icon: Gift, papeis: ['admin', 'gestor'] },
    ],
  },
  {
    titulo: 'Administração',
    itens: [
      {
        to: '/historico-operacoes',
        label: 'Histórico de operações',
        icon: History,
        papeis: ['admin'],
      },
    ],
  },
]

export function menuDoPapel(papel: PapelUsuario): SecaoMenu[] {
  return MENU_INTERNO.map((secao) => ({
    ...secao,
    itens: secao.itens.filter((item) => item.papeis.includes(papel)),
  })).filter((secao) => secao.itens.length > 0)
}

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/)
  const primeira = partes[0]?.[0] ?? ''
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : ''
  return (primeira + ultima).toUpperCase()
}
