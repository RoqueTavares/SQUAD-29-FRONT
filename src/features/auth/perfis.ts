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

// Catálogo de permissões — espelha RSIV.Domain.Seguranca.Permissoes. A API é a fonte da verdade;
// aqui as constantes servem só para esconder telas e botões.
export const PERMISSOES = {
  campanhasVer: 'campanhas.ver',
  campanhasCriar: 'campanhas.criar',
  campanhasEditar: 'campanhas.editar',
  campanhasExcluir: 'campanhas.excluir',
  campanhasEnviarAprovacao: 'campanhas.enviar_aprovacao',
  campanhasAprovar: 'campanhas.aprovar',
  vouchersVer: 'vouchers.ver',
  vouchersValidar: 'vouchers.validar',
  vouchersCancelar: 'vouchers.cancelar',
  vendasRegistrar: 'vendas.registrar',
  clientesGerenciar: 'clientes.gerenciar',
  lojasGerenciar: 'lojas.gerenciar',
  canaisGerenciar: 'canais.gerenciar',
  tiposGerenciar: 'tipos.gerenciar',
  logsVer: 'logs.ver',
  usuariosGerenciar: 'usuarios.gerenciar',
  meusVouchersVer: 'meus_vouchers.ver',
} as const

export type Permissao = (typeof PERMISSOES)[keyof typeof PERMISSOES]

// Administrador não tem permissões do portal do cliente (meus_vouchers.*).
const TODAS: string[] = Object.values(PERMISSOES).filter((p) => p !== PERMISSOES.meusVouchersVer)

const PADRAO_GESTOR: string[] = [
  PERMISSOES.campanhasVer,
  PERMISSOES.campanhasCriar,
  PERMISSOES.campanhasEditar,
  PERMISSOES.campanhasEnviarAprovacao,
  PERMISSOES.campanhasAprovar,
  PERMISSOES.vouchersVer,
  PERMISSOES.vouchersValidar,
  PERMISSOES.vouchersCancelar,
  PERMISSOES.vendasRegistrar,
  PERMISSOES.clientesGerenciar,
]

/** Permissões do usuário; sessões antigas (sem a lista) caem no padrão do papel. */
export function permissoesDe(usuario: Usuario | null): string[] {
  if (!usuario) return []
  if (usuario.permissoes) return usuario.permissoes
  const papel = papelDe(usuario)
  if (papel === 'admin') return TODAS
  if (papel === 'gestor') return PADRAO_GESTOR
  if (papel === 'cliente') return [PERMISSOES.meusVouchersVer]
  return []
}

export function temPermissao(usuario: Usuario | null, permissao: string): boolean {
  return permissoesDe(usuario).includes(permissao)
}
