import { z } from 'zod'
import { cpfValido } from '@/lib/cpf'

/**
 * Espelha o `ClienteResponse` real (ClientesController, branch `feat/b04-crud-cliente` do
 * SQUAD-29-BACK — ainda não mergeada em developer): `Id, Cpf, Nome, CreatedAt, UpdatedAt`.
 */
export interface Cliente {
  id: string
  nome: string
  /** Só dígitos (sem máscara). */
  cpf: string
  criado_em: string
  atualizado_em: string
}

export const identificarClienteSchema = z.object({
  cpf: z.string().refine((valor) => cpfValido(valor), 'CPF inválido.'),
})
export type IdentificarClienteFormValues = z.infer<typeof identificarClienteSchema>

/** Aba "Cadastrar" do modal — CPF e nome juntos, pra ser independente da aba "Buscar". */
export const cadastroClienteSchema = z.object({
  cpf: z.string().refine((valor) => cpfValido(valor), 'CPF inválido.'),
  nome: z.string().min(1, 'Informe o nome do cliente.'),
})
export type CadastroClienteFormValues = z.infer<typeof cadastroClienteSchema>
