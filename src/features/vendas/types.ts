import { z } from 'zod'
import type { MotivoVoucher, VoucherGerado } from '@/features/vouchers/types'

export interface TransacaoItem {
  produto_id: string
  descricao: string
  quantidade: number
  valor_unitario: number
}

/**
 * Espelha `VoucherAplicadoResponse` real (`TransacoesController`, branch `feat/b28-b32` do
 * SQUAD-29-BACK — ainda não mergeada em `developer`): o voucher nunca derruba a compra com erro —
 * vem sempre dentro da resposta 201, aceito ou rejeitado com os motivos.
 */
export interface VoucherAplicado {
  codigo: string
  aceito: boolean
  motivos: MotivoVoucher[]
}

/** Espelha `TransacaoResponse` real. */
export interface TransacaoCompra {
  id: string
  cliente_id: string
  loja_id: string
  canal_id: string
  data_compra: string
  status: string
  valor_total: number
  desconto: number
  valor_final: number
  voucher: VoucherAplicado | null
  itens: TransacaoItem[]
  /** Vouchers que a compra gerou para o cliente (F20). */
  vouchers_gerados: VoucherGerado[]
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
