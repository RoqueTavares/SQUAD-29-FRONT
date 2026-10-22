import { useMutation } from '@tanstack/react-query'
import { registrarCompra } from '../services/vendas.service'

export function useRegistrarCompra() {
  return useMutation({ mutationFn: registrarCompra })
}
