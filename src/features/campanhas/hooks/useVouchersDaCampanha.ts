import { useQuery } from '@tanstack/react-query'
import { listarVouchersDaCampanha } from '../services/vouchersCampanha.service'

/** Fica sob a chave ['vouchers'], então recarrega quando uma compra usa ou gera voucher. */
export function useVouchersDaCampanha(campanhaId: string) {
  return useQuery({
    queryKey: ['vouchers', 'campanha', campanhaId],
    queryFn: () => listarVouchersDaCampanha(campanhaId),
  })
}
