import { useQuery } from '@tanstack/react-query'
import { listarOperacoes } from '../services/operacoes.service'

export function useOperacoes() {
  return useQuery({
    queryKey: ['logs-operacoes'],
    queryFn: listarOperacoes,
  })
}
