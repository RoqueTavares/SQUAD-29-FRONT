import { z } from 'zod'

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
  // F18: o item agora vem do catálogo de produtos (busca/seed), não é mais texto livre.
  produto_id: z.string().min(1, 'Selecione um produto'),
  descricao: z.string().min(1, 'Informe a descrição do item'),
  quantidade: z.coerce
    .number<number>({ error: 'Informe uma quantidade' })
    .int('Quantidade deve ser um número inteiro')
    .min(1, 'Quantidade mínima é 1'),
  valor_unitario: z.coerce
    .number<number>({ error: 'Informe um valor' })
    .min(0.01, 'Informe um valor maior que zero'),
})

export const novaTransacaoFormSchema = z.object({
  cliente_id: z.string().min(1, 'Identifique o cliente pelo CPF antes de continuar'),
  loja_id: z.string().min(1, 'Selecione a loja'),
  canal_id: z.string().min(1, 'Selecione o canal'),
  voucher_codigo: z.string().optional(),
  itens: z.array(itemCompraFormSchema).min(1, 'Adicione ao menos um item à compra'),
})

export type ItemCompraFormValues = z.infer<typeof itemCompraFormSchema>
export type NovaTransacaoFormValues = z.infer<typeof novaTransacaoFormSchema>
export type NovaTransacaoFormInput = z.input<typeof novaTransacaoFormSchema>

export interface RegistrarCompraDto {
  cliente_id: string
  loja_id: string
  canal_id: string
  voucher_codigo: string | null
  itens: TransacaoItem[]
}
