import { redirect, type LoaderFunctionArgs } from 'react-router-dom'
import type { PapelUsuario } from '@/types'
import { obterUsuario } from '@/lib/sessao'
import { papelDe, rotaInicial, temPermissao } from '@/features/auth/perfis'

/**
 * Loader de rota protegida. Sem sessão → /login. Com sessão mas sem o perfil exigido →
 * /acesso-negado. A raiz "/" manda cada perfil para sua página inicial em vez de negar acesso.
 */
export function exigirPapel(...papeis: PapelUsuario[]) {
  return ({ request }: LoaderFunctionArgs) => {
    const usuario = obterUsuario()

    if (!usuario) {
      throw redirect('/login')
    }

    const papel = papelDe(usuario)
    if (papeis.length > 0 && !papeis.includes(papel)) {
      const { pathname } = new URL(request.url)
      // Cliente não entra na área interna e a equipe não entra no portal: cada um volta à sua página inicial.
      const cruzouAreas = papeis.includes('cliente') !== (papel === 'cliente')
      throw redirect(pathname === '/' || cruzouAreas ? rotaInicial(papel) : '/acesso-negado')
    }

    return null
  }
}

/** Rota que exige uma permissão específica; sem ela vai para /acesso-negado (a API também barra). */
export function exigirPermissao(permissao: string) {
  return () => {
    const usuario = obterUsuario()

    if (!usuario) {
      throw redirect('/login')
    }

    if (!temPermissao(usuario, permissao)) {
      throw redirect('/acesso-negado')
    }

    return null
  }
}

export const exigirAutenticacao = exigirPapel()

export function exigirVisitante() {
  const usuario = obterUsuario()
  if (usuario) {
    throw redirect(rotaInicial(papelDe(usuario)))
  }
  return null
}
