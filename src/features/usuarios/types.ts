import { z } from 'zod'

export type TipoPerfil = 'Administrador' | 'Gestor' | 'Personalizado' | 'Cliente'

/** Valor do select de perfil para o usuário do portal do cliente (sem grupo nem perfil de acesso). */
export const PERFIL_CLIENTE = 'Cliente'

export interface UsuarioAdmin {
  id: string
  nome: string
  email: string
  perfil: TipoPerfil
  grupoId: string | null
  createdAt: string
  updatedAt: string
  ativo: boolean
  perfilAcessoId: string | null
  perfilAcessoNome: string | null
  clienteId?: string | null
  permissoes: string[]
}

export interface PermissaoCatalogo {
  codigo: string
  grupo: string
  descricao: string
}

/** `id` nulo = perfil de sistema (Administrador/Gestor), imutável. */
export interface PerfilAcesso {
  id: string | null
  nome: string
  descricao: string | null
  sistema: boolean
  permissoes: string[]
  totalUsuarios: number
  updatedAt: string | null
}

export interface CriarUsuarioDto {
  nome: string
  email: string
  senha: string
  perfil: TipoPerfil
  perfilAcessoId?: string
  clienteId?: string
}

export interface AtualizarUsuarioDto {
  nome?: string
  email?: string
  senha?: string
  perfil?: TipoPerfil
  perfilAcessoId?: string
  ativo?: boolean
}

export interface SalvarPerfilAcessoDto {
  nome: string
  descricao?: string
  permissoes: string[]
}

export const usuarioFormSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome').max(150, 'Máximo de 150 caracteres'),
  email: z.string().trim().min(1, 'Informe o e-mail').email('E-mail inválido').max(254, 'Máximo de 254 caracteres'),
  senha: z.string().max(128, 'Máximo de 128 caracteres'),
  perfilChave: z.string().min(1, 'Selecione o perfil de acesso'),
  ativo: z.boolean(),
})

export type UsuarioFormValues = z.infer<typeof usuarioFormSchema>

export const perfilFormSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome do perfil').max(100, 'Máximo de 100 caracteres'),
  descricao: z.string().trim().max(500, 'Máximo de 500 caracteres'),
})

export type PerfilFormValues = z.infer<typeof perfilFormSchema>

export const novaSenhaSchema = z.object({
  novaSenha: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres').max(128, 'Máximo de 128 caracteres'),
})

export type NovaSenhaValues = z.infer<typeof novaSenhaSchema>

/** Valor do select de perfil: "Administrador", "Gestor" ou "p:" + id do perfil personalizado. */
export function chaveDoPerfil(perfil: PerfilAcesso): string {
  return perfil.id ? `p:${perfil.id}` : perfil.nome
}

export function perfilDoUsuario(usuario: UsuarioAdmin): string {
  return usuario.perfil === 'Personalizado' && usuario.perfilAcessoId ? `p:${usuario.perfilAcessoId}` : usuario.perfil
}

export function paraPayloadDePerfil(chave: string): Pick<CriarUsuarioDto, 'perfil' | 'perfilAcessoId'> {
  return chave.startsWith('p:')
    ? { perfil: 'Personalizado', perfilAcessoId: chave.slice(2) }
    : { perfil: chave as TipoPerfil }
}
