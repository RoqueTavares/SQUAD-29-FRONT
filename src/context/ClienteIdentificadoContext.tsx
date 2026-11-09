import { createContext, useContext, useState, ReactNode } from 'react'
import type { Cliente } from '@/features/clientes/types'

interface ClienteIdentificadoContextType {
  cliente: Cliente | null
  identificar: (cliente: Cliente) => void
  limpar: () => void
  modalAberto: boolean
  abrirModal: () => void
  fecharModal: () => void
}

const ClienteIdentificadoContext = createContext<ClienteIdentificadoContextType | undefined>(undefined)

// F17: guarda o cliente identificado por CPF (IdentificarClienteModal, acionado pelo cabeçalho)
// pra outras telas da operação (ex.: Nova Venda) reaproveitarem sem pedir o CPF de novo. Só em
// memória — fecha a aba/recarrega a página e precisa identificar de novo (igual ao resto do
// estado do AppContext). `modalAberto` também fica aqui porque o botão que abre o modal (no
// Header) não é quem necessariamente precisa reabri-lo — a tela de Nova Venda também aciona.
export function ClienteIdentificadoProvider({ children }: { children: ReactNode }) {
  const [cliente, setCliente] = useState<Cliente | null>(null)
  const [modalAberto, setModalAberto] = useState(false)

  return (
    <ClienteIdentificadoContext.Provider
      value={{
        cliente,
        identificar: setCliente,
        limpar: () => setCliente(null),
        modalAberto,
        abrirModal: () => setModalAberto(true),
        fecharModal: () => setModalAberto(false),
      }}
    >
      {children}
    </ClienteIdentificadoContext.Provider>
  )
}

export function useClienteIdentificado() {
  const context = useContext(ClienteIdentificadoContext)
  if (!context) {
    throw new Error('useClienteIdentificado deve ser usado dentro de ClienteIdentificadoProvider')
  }
  return context
}
