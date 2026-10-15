import { z } from 'zod'
import { ESTADOS_BRASIL } from '@/lib/constants'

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

export interface Loja {
  id: string
  nome: string
  grupo_lojas_id: string
  cidade: string
  uf: string
  ativo: boolean
}

export const lojaFormSchema = z.object({
  nome: z.string().min(1, 'Informe o nome da loja'),
  grupo_lojas_id: z.string().min(1, 'Selecione um grupo de lojas'),
  cidade: z.string().min(1, 'Informe a cidade'),
  uf: z
    .string()
    .refine((uf) => (ESTADOS_BRASIL as readonly string[]).includes(uf), {
      message: 'Selecione um estado',
    }),
})

export type LojaFormValues = z.infer<typeof lojaFormSchema>

export type CriarLojaDto = LojaFormValues

export type AtualizarLojaDto = Partial<LojaFormValues> & { ativo?: boolean }
