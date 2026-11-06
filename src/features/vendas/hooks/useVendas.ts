import { useMutation, useQueryClient } from '@tanstack/react-query'
import { registrarCompra } from '../services/vendas.service'

export function useRegistrarCompra() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: registrarCompra,
    // A compra com voucher aceito muda o status dele para Utilizado — a consulta de vouchers recarrega.
    onSuccess: (venda) => {
      if (venda.voucher?.aceito) return queryClient.invalidateQueries({ queryKey: ['vouchers'] })
    },
  })
}
