import type { PapelUsuario, Usuario } from '@/types'

// Enquanto o login (mock) não informa o perfil de acesso, o usuário é tratado como administrador.
const PAPEL_PADRAO: PapelUsuario = 'admin'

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
