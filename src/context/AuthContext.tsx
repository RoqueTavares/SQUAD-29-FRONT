import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import type { Usuario } from '@/types'
import { login as loginService, logout as logoutService, obterUsuarioAtual } from '@/features/auth/services/auth.service'
import type { LoginFormValues } from '@/features/auth/types'
import { definirSessao, limparSessao, obterSessao } from '@/lib/sessao'

interface AuthContextType {
  usuario: Usuario | null
  isAuthenticated: boolean
  login: (dados: LoginFormValues) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)

  // Ao montar, reidrata o usuário a partir do cookie de sessão (sem token no navegador).
  useEffect(() => {
    obterSessao(obterUsuarioAtual).then(setUsuario)
  }, [])

  const login = async (dados: LoginFormValues) => {
    const usuarioLogado = await loginService(dados)
    definirSessao(usuarioLogado)
    setUsuario(usuarioLogado)
  }

  const logout = () => {
    limparSessao()
    setUsuario(null)
    void logoutService()
  }

  return (
    <AuthContext.Provider value={{ usuario, isAuthenticated: !!usuario, login, logout }}>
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
