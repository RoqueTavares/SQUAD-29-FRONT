import { useEffect } from 'react'
import type { Usuario } from '@/types'

const CHAVE_USUARIO = 'usuario'
const EVENTO_SESSAO_EXPIRADA = 'sessao:expirada'

export function obterUsuario(): Usuario | null {
  const bruto = localStorage.getItem(CHAVE_USUARIO)
  if (!bruto) return null
  try {
    return JSON.parse(bruto) as Usuario
  } catch {
    return null
  }
}

export function definirUsuario(usuario: Usuario | null) {
  if (usuario) {
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario))
  } else {
    localStorage.removeItem(CHAVE_USUARIO)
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
