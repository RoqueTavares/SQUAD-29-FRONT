export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

// Perfis de acesso do protótipo (Figma): Administrador, Gestor e Cliente.
export type PapelUsuario = 'admin' | 'gestor' | 'cliente'

export interface Usuario {
  id: string
  nome: string
  email: string
  /** Cargo exibido na interface (ex.: "Gerente Administrativa"). */
  perfil: string
  /**
   * Perfil de acesso que define rotas e menus permitidos. Deve vir da API de login (B02);
   * enquanto não vier, ver `papelDe` em features/auth/perfis.ts.
   */
  papel?: PapelUsuario
  /** Permissões efetivas (catálogo `recurso.acao`) devolvidas pela API em /auth/login e /auth/me. */
  permissoes?: string[]
  /** Nome do perfil de acesso personalizado, quando houver. */
  perfilAcesso?: string
  grupo_id?: string
  /** Cliente vinculado (somente usuários do portal do cliente). */
  clienteId?: string
}
