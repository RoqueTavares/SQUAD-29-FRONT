import { z } from 'zod'
import type { MotivoRecusa, VoucherGerado } from '@/features/vouchers/types'

export interface TransacaoItem {
  produto_id: string
  descricao: string
  quantidade: number
  valor_unitario: number
}

/** Resultado do voucher informado na compra. Rejeitado não impede o registro da compra. */
export interface VoucherDaCompra {
  codigo: string
  aceito: boolean
  /** Vazio quando o voucher foi aceito. */
  motivos: MotivoRecusa[]
}

export interface TransacaoCompra {
  id: string
  cliente_id: string
  loja_id: string
  canal_id: string
  /** null quando a compra não informou voucher. */
  voucher: VoucherDaCompra | null
  /** Soma dos itens, antes do desconto. */
  valor_total: number
  /** 0 quando a compra não usou voucher ou ele foi rejeitado. */
  desconto: number
  valor_final: number
  data_transacao: string
  itens: TransacaoItem[]
  /** Vouchers que o cliente ganhou por esta compra. */
  vouchers_gerados: VoucherGerado[]
}

export const itemCompraFormSchema = z.object({
  // F18: o item agora vem do catálogo de produtos (busca/seed), não é mais texto livre.
  produto_id: z.string().min(1, 'Selecione um produto'),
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
  cliente_id: z.string().min(1, 'Identifique o cliente pelo CPF antes de continuar'),
  loja_id: z.string().min(1, 'Selecione a loja'),
  canal_id: z.string().min(1, 'Selecione o canal'),
  itens: z.array(itemCompraFormSchema).min(1, 'Adicione ao menos um item à compra'),
})

export type ItemCompraFormValues = z.infer<typeof itemCompraFormSchema>
export type NovaTransacaoFormValues = z.infer<typeof novaTransacaoFormSchema>

export interface RegistrarCompraDto {
  cliente_id: string
  loja_id: string
  canal_id: string
  voucher_codigo: string | null
  itens: TransacaoItem[]
}
