import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { Usuario } from '@/types'
import {
  login as loginService,
  logout as logoutService,
  obterUsuarioAtual,
} from '@/features/auth/services/auth.service'
import { definirUsuario, obterUsuario } from '@/lib/sessao'
import type { LoginFormValues } from '@/features/auth/types'

interface AuthContextType {
  usuario: Usuario | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (dados: LoginFormValues) => Promise<Usuario>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => obterUsuario())
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    obterUsuarioAtual()
      .then((u) => {
        setUsuario(u)
        definirUsuario(u)
      })
      .finally(() => setIsLoading(false))
  }, [])

  const login = async (dados: LoginFormValues) => {
    const resposta = await loginService(dados)
    definirUsuario(resposta.usuario)
    setUsuario(resposta.usuario)
    return resposta.usuario
  }

  const logout = async () => {
    await logoutService().catch(() => {})
    definirUsuario(null)
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, isAuthenticated: !!usuario, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext deve ser usado dentro de AuthProvider')
  }
  return context
}
