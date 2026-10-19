import { useEffect } from 'react'
import type { Usuario } from '@/types'

// Leitura da sessão para os guards de rota e o interceptor do axios. Usa as mesmas chaves do
// localStorage que o AuthContext grava no login.
const CHAVE_TOKEN = 'token'
const CHAVE_USUARIO = 'usuario'

const EVENTO_SESSAO_EXPIRADA = 'sessao:expirada'

export function obterToken(): string | null {
  return localStorage.getItem(CHAVE_TOKEN)
}

export function obterUsuario(): Usuario | null {
  if (!obterToken()) return null
  const bruto = localStorage.getItem(CHAVE_USUARIO)
  if (!bruto) return null
  try {
    return JSON.parse(bruto) as Usuario
  } catch {
    return null
  }
}

/** Chamado pelo interceptor do axios quando a API responde 401. */
export function avisarSessaoExpirada() {
  window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA))
}

/** Usado pelos layouts protegidos: executa `aoExpirar` (logout) quando a API responde 401. */
export function useSessaoExpirada(aoExpirar: () => void) {
  useEffect(() => {
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar)
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar)
  }, [aoExpirar])
}
