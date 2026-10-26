import { redirect, type LoaderFunctionArgs } from 'react-router-dom'
import type { PapelUsuario } from '@/types'
import { obterUsuarioAtual } from '@/features/auth/services/auth.service'
import { papelDe, rotaInicial } from '@/features/auth/perfis'
import { obterSessao } from '@/lib/sessao'

/**
 * Loader de rota protegida. Sem sessão → /login. Com sessão mas sem o perfil exigido →
 * /acesso-negado. A raiz "/" manda cada perfil para sua página inicial em vez de negar acesso.
 */
export function exigirPapel(...papeis: PapelUsuario[]) {
  return async ({ request }: LoaderFunctionArgs) => {
    const usuario = await obterSessao(obterUsuarioAtual)

    if (!usuario) {
      throw redirect('/login')
    }

    const papel = papelDe(usuario)
    if (papeis.length > 0 && !papeis.includes(papel)) {
      const { pathname } = new URL(request.url)
      throw redirect(pathname === '/' ? rotaInicial(papel) : '/acesso-negado')
    }

    return null
  }
}

export const exigirAutenticacao = exigirPapel()

export async function exigirVisitante() {
  const usuario = await obterSessao(obterUsuarioAtual)
  if (usuario) {
    throw redirect(rotaInicial(papelDe(usuario)))
  }
  return null
}
