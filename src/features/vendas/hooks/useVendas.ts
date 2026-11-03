import { useMutation, useQueryClient } from '@tanstack/react-query'
import { registrarCompra } from '../services/vendas.service'

export function useRegistrarCompra() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: registrarCompra,
    // A compra pode usar um voucher (vira Utilizado) ou gerar um novo: a consulta de vouchers recarrega.
    onSuccess: (venda) => {
      if (venda.voucher?.aceito || venda.vouchers_gerados.length > 0) {
        return queryClient.invalidateQueries({ queryKey: ['vouchers'] })
      }
    },
  })
}
