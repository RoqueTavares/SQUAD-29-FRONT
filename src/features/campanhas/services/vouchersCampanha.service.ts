import { listarVouchers } from '@/features/vouchers/services/vouchers.service'
import type { VoucherListaItem } from '@/features/vouchers/types'

// MOCK: ao integrar, trocar o corpo por `api.get('/campanhas/{id}/vouchers')`, mantendo a assinatura.
// Reaproveita a lista de vouchers para a tela mostrar os mesmos dados da consulta geral.
export async function listarVouchersDaCampanha(campanhaId: string): Promise<VoucherListaItem[]> {
  const vouchers = await listarVouchers()
  return vouchers.filter((voucher) => voucher.campanha_id === campanhaId)
}
