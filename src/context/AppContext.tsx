import { createContext, useContext, useState, ReactNode } from 'react'

type CampanhaStatus = 'ativa' | 'agendada' | 'encerrada' | 'aguardando' | 'rascunho'

interface Campanha {
  id: number
  nome: string
  inicio: string
  fim: string
  beneficio: string
  vouchersUsados: number
  vouchersTotal: number
  status: CampanhaStatus
  // F22: bandeira (grupo de lojas) e lojas participantes, informadas no formulário (F08)
  grupoLojasId?: string
  lojaIds?: string[]
}

interface Solicitacao {
  id: string
  nome: string
  beneficio: string
  solicitante: string
  enviadaEm: string
}

export interface Voucher {
  id: string
  campanha_id: string
  cliente_id: string
  codigo: string
  usuario: string
  campanha: string
  data: string
  status: string
}

interface AppContextType {
  campanhas: Campanha[]
  solicitacoes: Solicitacao[]
  vouchers: Voucher[]
  adicionarCampanha: (campanha: Omit<Campanha, 'id'>) => void
  adicionarSolicitacao: (solicitacao: Omit<Solicitacao, 'id'>) => void
  adicionarVoucher: (voucher: Omit<Voucher, 'id'>) => void
  atualizarVoucher: (id: string, dados: Partial<Voucher>) => void
  atualizarCampanha: (id: number, dados: Partial<Campanha>) => void
  atualizarSolicitacao: (id: string, dados: Partial<Solicitacao>) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

const CAMPANHAS_INICIAIS: Campanha[] = [
  { id: 1, nome: 'Retenção de Clientes de Alto Valor', inicio: '01/10/2026', fim: '31/12/2026', beneficio: '20% OFF', vouchersUsados: 156, vouchersTotal: 500, status: 'ativa' },
  { id: 2, nome: 'Promoção de Boas-vindas', inicio: '01/10/2026', fim: '30/11/2026', beneficio: 'R$ 30 OFF', vouchersUsados: 82, vouchersTotal: 300, status: 'agendada' },
  { id: 3, nome: 'Campanha de Verão', inicio: '01/01/2026', fim: '28/02/2026', beneficio: 'Frete grátis', vouchersUsados: 240, vouchersTotal: 240, status: 'encerrada' },
  { id: 4, nome: 'Black Friday 2026', inicio: '27/11/2026', fim: '30/11/2026', beneficio: '30% OFF', vouchersUsados: 0, vouchersTotal: 2000, status: 'aguardando' },
  { id: 5, nome: 'Dia das Mães', inicio: '05/05/2026', fim: '12/05/2026', beneficio: 'R$ 50 OFF', vouchersUsados: 318, vouchersTotal: 400, status: 'encerrada' },
  { id: 6, nome: 'Promoção de Aniversário', inicio: '15/09/2026', fim: '22/09/2026', beneficio: '15% OFF', vouchersUsados: 201, vouchersTotal: 250, status: 'encerrada' },
  { id: 7, nome: 'Cyber Monday', inicio: '02/12/2026', fim: '02/12/2026', beneficio: 'R$ 80 OFF', vouchersUsados: 0, vouchersTotal: 1000, status: 'agendada' },
]

const SOLICITACOES_INICIAIS: Solicitacao[] = [
  { id: '1', nome: 'Retenção de Clientes de Alto Valor', beneficio: '20% OFF', solicitante: 'Bruna Costa', enviadaEm: '14/10/2026' },
  { id: '2', nome: 'Black Friday 2026', beneficio: '30% OFF', solicitante: 'Bruna Costa', enviadaEm: '13/10/2026' },
  { id: '3', nome: 'Promoção de Boas-vindas', beneficio: 'R$ 30 OFF', solicitante: 'Mariana Lima', enviadaEm: '12/10/2026' },
]

const VOUCHERS_INICIAIS: Voucher[] = [
  { id: '1', campanha_id: '1', cliente_id: 'cliente-1', codigo: 'VCH-001', usuario: 'João Silva', campanha: 'Retenção de Clientes de Alto Valor', data: '14/10/2026', status: 'Utilizado' },
  { id: '2', campanha_id: '1', cliente_id: 'cliente-2', codigo: 'VCH-002', usuario: 'Maria Santos', campanha: 'Retenção de Clientes de Alto Valor', data: '14/10/2026', status: 'Utilizado' },
  { id: '3', campanha_id: '1', cliente_id: 'cliente-3', codigo: 'VCH-003', usuario: 'Pedro Costa', campanha: 'Retenção de Clientes de Alto Valor', data: '13/10/2026', status: 'Disponível' },
  { id: '4', campanha_id: '1', cliente_id: 'cliente-4', codigo: 'VCH-004', usuario: 'Ana Oliveira', campanha: 'Retenção de Clientes de Alto Valor', data: '13/10/2026', status: 'Expirado' },
  { id: '5', campanha_id: '5', cliente_id: 'cliente-5', codigo: 'VCH-005', usuario: 'Carlos Lima', campanha: 'Dia das Mães', data: '12/05/2026', status: 'Utilizado' },
  { id: '6', campanha_id: '2', cliente_id: 'cliente-6', codigo: 'VCH-006', usuario: 'Fernanda Alves', campanha: 'Promoção de Boas-vindas', data: '15/10/2026', status: 'Disponível' },
  { id: '7', campanha_id: '5', cliente_id: 'cliente-7', codigo: 'VCH-007', usuario: 'Lucas Rocha', campanha: 'Dia das Mães', data: '10/05/2026', status: 'Expirado' },
  { id: '8', campanha_id: '6', cliente_id: 'cliente-8', codigo: 'VCH-008', usuario: 'Beatriz Souza', campanha: 'Promoção de Aniversário', data: '20/09/2026', status: 'Utilizado' },
]

export function AppProvider({ children }: { children: ReactNode }) {
  const [campanhas, setCampanhas] = useState<Campanha[]>(CAMPANHAS_INICIAIS)
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>(SOLICITACOES_INICIAIS)
  const [vouchers, setVouchers] = useState<Voucher[]>(VOUCHERS_INICIAIS)

  const adicionarCampanha = (campanha: Omit<Campanha, 'id'>) => {
    const novoId = Math.max(...campanhas.map(c => c.id), 0) + 1
    setCampanhas(prev => [...prev, { ...campanha, id: novoId }])
  }

  const adicionarSolicitacao = (solicitacao: Omit<Solicitacao, 'id'>) => {
    const novoId = (parseInt(solicitacoes[solicitacoes.length - 1]?.id || '0', 10) + 1).toString()
    setSolicitacoes(prev => [...prev, { ...solicitacao, id: novoId }])
  }

  const adicionarVoucher = (voucher: Omit<Voucher, 'id'>) => {
    const novoId = (parseInt(vouchers[vouchers.length - 1]?.id || '0', 10) + 1).toString()
    setVouchers(prev => [...prev, { ...voucher, id: novoId }])
  }

  const atualizarVoucher = (id: string, dados: Partial<Voucher>) => {
    setVouchers((prev) => prev.map((voucher) => (voucher.id === id ? { ...voucher, ...dados } : voucher)))
  }

  const atualizarCampanha = (id: number, dados: Partial<Campanha>) => {
    setCampanhas(prev => prev.map(c => c.id === id ? { ...c, ...dados } : c))
  }

  const atualizarSolicitacao = (id: string, dados: Partial<Solicitacao>) => {
    setSolicitacoes(prev => prev.map(s => s.id === id ? { ...s, ...dados } : s))
  }

  return (
    <AppContext.Provider
      value={{
        campanhas,
        solicitacoes,
        vouchers,
        adicionarCampanha,
        adicionarSolicitacao,
        adicionarVoucher,
        atualizarVoucher,
        atualizarCampanha,
        atualizarSolicitacao,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext deve ser usado dentro de AppProvider')
  }
  return context
}
