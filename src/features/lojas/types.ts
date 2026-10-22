import { z } from 'zod'

export interface GrupoLojasOpcao {
  id: string
  nome: string
}

// PLACEHOLDER: Grupo_Lojas ainda não tem cadastro próprio no squad (fora do escopo de
// F04 — CRUD Lojas). Lista fixa só para preencher o seletor até existir um CRUD real.
export const GRUPOS_LOJAS_MOCK: GrupoLojasOpcao[] = [
  { id: 'grupo-1', nome: 'Grupo Centro-Sul' },
  { id: 'grupo-2', nome: 'Grupo Norte-Nordeste' },
  { id: 'grupo-3', nome: 'Grupo Franquias' },
]

// Status provisório: o backend (LojasController/CriarLojaRequest, SQUAD-29-BACK) modela
// `status` como texto livre ("TODO: valores em definição pelo time"), não como um enum
// fechado. Usamos estes dois valores só como ponto de partida até o time decidir a lista
// final — não assumir que são os únicos possíveis.
export const STATUS_LOJA_SUGERIDOS = ['Ativo', 'Inativo'] as const

export interface Loja {
  id: string
  nome: string
  grupo_lojas_id: string
  cnpj: string | null
  status: string
}

export const lojaFormSchema = z.object({
  nome: z.string().min(1, 'Informe o nome da loja'),
  grupo_lojas_id: z.string().min(1, 'Selecione um grupo de lojas'),
  cnpj: z.string().optional(),
  status: z.string().min(1, 'Selecione um status'),
})

export type LojaFormValues = z.infer<typeof lojaFormSchema>

export type CriarLojaDto = LojaFormValues

export type AtualizarLojaDto = Partial<LojaFormValues>
