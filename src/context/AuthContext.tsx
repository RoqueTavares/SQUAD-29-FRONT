import { createContext, useContext, useState, ReactNode } from 'react'
import type { Usuario } from '@/types'
import { login as loginService } from '@/features/auth/services/auth.service'
import type { LoginFormValues } from '@/features/auth/types'

interface AuthContextType {
  usuario: Usuario | null
  isAuthenticated: boolean
  login: (dados: LoginFormValues) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function lerUsuarioArmazenado(): Usuario | null {
  if (!localStorage.getItem('token')) return null
  const bruto = localStorage.getItem('usuario')
  if (!bruto) return null
  try {
    return JSON.parse(bruto) as Usuario
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => lerUsuarioArmazenado())

  const login = async (dados: LoginFormValues) => {
    const resposta = await loginService(dados)
    localStorage.setItem('token', resposta.token)
    localStorage.setItem('usuario', JSON.stringify(resposta.usuario))
    setUsuario(resposta.usuario)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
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
