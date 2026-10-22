import { z } from 'zod'

export interface ClienteOpcao {
  id: string
  nome: string
  cpf: string
}

// PLACEHOLDER: Cliente ainda não tem cadastro próprio no squad (fora do escopo de F02 — Login,
// F04 — CRUD Lojas, F05 — CRUD Canais, F06 — CRUD Tipos de Benefício). Lista fixa só para
// preencher o seletor até existir um CRUD real, no mesmo padrão adotado para Grupo_Lojas em
// features/lojas/types.ts.
export const CLIENTES_MOCK: ClienteOpcao[] = [
  { id: 'cliente-1', nome: 'João Silva', cpf: '123.456.789-00' },
  { id: 'cliente-2', nome: 'Ana Oliveira', cpf: '987.654.321-00' },
  { id: 'cliente-3', nome: 'Carla Souza', cpf: '456.789.123-00' },
  { id: 'cliente-4', nome: 'Marcos Pereira', cpf: '321.654.987-00' },
]

export interface TransacaoItem {
  produto_id: string
  descricao: string
  quantidade: number
  valor_unitario: number
}

export interface TransacaoCompra {
  id: string
  cliente_id: string
  loja_id: string
  canal_id: string
  voucher_id: string | null
  valor_total: number
  data_transacao: string
  itens: TransacaoItem[]
}

export const itemCompraFormSchema = z.object({
  descricao: z.string().min(1, 'Informe a descrição do item'),
  quantidade: z.coerce
    .number({ invalid_type_error: 'Informe uma quantidade' })
    .int('Quantidade deve ser um número inteiro')
    .min(1, 'Quantidade mínima é 1'),
  valor_unitario: z.coerce
    .number({ invalid_type_error: 'Informe um valor' })
    .min(0.01, 'Informe um valor maior que zero'),
})

export const novaTransacaoFormSchema = z.object({
  cliente_id: z.string().min(1, 'Selecione o cliente'),
  loja_id: z.string().min(1, 'Selecione a loja'),
  canal_id: z.string().min(1, 'Selecione o canal'),
  voucher_codigo: z.string().optional(),
  itens: z.array(itemCompraFormSchema).min(1, 'Adicione ao menos um item à compra'),
})

export type ItemCompraFormValues = z.infer<typeof itemCompraFormSchema>
export type NovaTransacaoFormValues = z.infer<typeof novaTransacaoFormSchema>

export interface RegistrarCompraDto {
  cliente_id: string
  loja_id: string
  canal_id: string
  voucher_codigo: string | null
  itens: Array<Omit<TransacaoItem, 'produto_id'>>
}
