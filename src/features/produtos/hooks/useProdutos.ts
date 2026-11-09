import { useQuery } from '@tanstack/react-query'
import { buscarProdutos } from '../services/produtos.service'

export function useBuscarProdutos(termo: string) {
  return useQuery({ queryKey: ['produtos', termo], queryFn: () => buscarProdutos(termo) })
}
