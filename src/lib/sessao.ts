import { useEffect } from 'react'
import type { Usuario } from '@/types'

// A sessão é um cookie HttpOnly gerenciado pela API: o navegador nunca lê o token. Aqui fica
// apenas o usuário já conhecido, em memória (sem localStorage), para os guards e o layout.
const EVENTO_SESSAO_EXPIRADA = 'sessao:expirada'

let usuarioEmMemoria: Usuario | null = null
let consultaEmAndamento: Promise<Usuario | null> | null = null

/** Retorna o usuário da sessão. Consulta a API (`buscar`) uma única vez enquanto não houver cache. */
export function obterSessao(buscar: () => Promise<Usuario | null>): Promise<Usuario | null> {
  if (usuarioEmMemoria) return Promise.resolve(usuarioEmMemoria)

  consultaEmAndamento ??= buscar()
    .then((usuario) => {
      usuarioEmMemoria = usuario
      return usuario
    })
    .finally(() => {
      consultaEmAndamento = null
    })

  return consultaEmAndamento
}

export function definirSessao(usuario: Usuario | null) {
  usuarioEmMemoria = usuario
}

export function limparSessao() {
  usuarioEmMemoria = null
  consultaEmAndamento = null
}

/** Chamado pelo interceptor do axios quando a sessão não pode ser renovada. */
export function avisarSessaoExpirada() {
  window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA))
}

/** Usado pelos layouts protegidos: executa `aoExpirar` (logout) quando a sessão expira. */
export function useSessaoExpirada(aoExpirar: () => void) {
  useEffect(() => {
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar)
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar)
  }, [aoExpirar])
}
