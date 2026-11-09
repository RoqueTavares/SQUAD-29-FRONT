import { useAuthContext } from '@/context/AuthContext'
import { permissoesDe } from './perfis'

/** `can('campanhas.criar')` — use para esconder botões e ações; a API continua sendo a barreira real. */
export function usePermissao() {
  const { usuario } = useAuthContext()
  const permissoes = permissoesDe(usuario)

  return {
    permissoes,
    can: (permissao: string) => permissoes.includes(permissao),
    canAny: (...lista: string[]) => lista.some((p) => permissoes.includes(p)),
  }
}
