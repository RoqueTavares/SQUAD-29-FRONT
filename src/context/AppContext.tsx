import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { usePermissao } from '@/features/auth/usePermissao'
import { PERMISSOES } from '@/features/auth/perfis'
import { listarCampanhas } from '@/features/campanhas/services/campanhas.service'
import { listarSolicitacoes } from '@/features/aprovacao/services/solicitacoes.service'

interface Contagem {
  readonly length: number
}

interface AppContextType {
  totalCampanhas: number
  totalSolicitacoesPendentes: number
  /** Compatível com o uso antigo (`campanhas.length` / `solicitacoes.length`) no Sidebar. */
  campanhas: Contagem
  solicitacoes: Contagem
}

const AppContext = createContext<AppContextType | undefined>(undefined)

// Contadores do menu lateral vindos da API (antes eram dados fictícios em memória).
// As chaves começam com 'campanhas' / 'solicitacoes' para serem invalidadas junto com as telas.
export function AppProvider({ children }: { children: ReactNode }) {
  const { can, canAny } = usePermissao()
  const verCampanhas = can(PERMISSOES.campanhasVer)
  const verSolicitacoes = canAny(PERMISSOES.campanhasVer, PERMISSOES.campanhasAprovar)

  const campanhasQuery = useQuery({
    queryKey: ['campanhas', 'total'],
    queryFn: () => listarCampanhas({ page: 1, pageSize: 1 }),
    enabled: verCampanhas,
    staleTime: 60_000,
  })

  const solicitacoesQuery = useQuery({
    queryKey: ['solicitacoes', 'total'],
    queryFn: () => listarSolicitacoes(undefined, 1, 1),
    enabled: verSolicitacoes,
    staleTime: 60_000,
  })

  const valor = useMemo<AppContextType>(() => {
    const totalCampanhas = campanhasQuery.data?.total ?? 0
    const totalSolicitacoesPendentes = solicitacoesQuery.data?.total ?? 0
    return {
      totalCampanhas,
      totalSolicitacoesPendentes,
      campanhas: { length: totalCampanhas },
      solicitacoes: { length: totalSolicitacoesPendentes },
    }
  }, [campanhasQuery.data, solicitacoesQuery.data])

  return <AppContext.Provider value={valor}>{children}</AppContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppContext() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext deve ser usado dentro de AppProvider')
  }
  return context
}
