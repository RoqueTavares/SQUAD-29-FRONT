import type { PapelUsuario, Usuario } from '@/types'

// Usuário sem papel definido recebe o menor privilégio, nunca o de administrador.
const PAPEL_PADRAO: PapelUsuario = 'cliente'

export function papelDe(usuario: Usuario): PapelUsuario {
  return usuario.papel ?? PAPEL_PADRAO
}

export function temPapel(usuario: Usuario | null, ...papeis: PapelUsuario[]): boolean {
  return !!usuario && papeis.includes(papelDe(usuario))
}

// Página inicial de cada perfil (usada ao acessar "/" e nas telas de erro).
export function rotaInicial(papel: PapelUsuario): string {
  return papel === 'cliente' ? '/meus-vouchers' : '/'
}
