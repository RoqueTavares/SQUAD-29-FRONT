import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { obterRestricao, salvarRestricao } from '../services/restricoes.service'
import type { RestricaoCampanha } from '../types'

export function useRestricao(campanhaId: string) {
  return useQuery({ queryKey: ['restricoes', campanhaId], queryFn: () => obterRestricao(campanhaId) })
}

export function useSalvarRestricao(campanhaId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dados: Omit<RestricaoCampanha, 'campanha_id'>) => salvarRestricao(campanhaId, dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['restricoes', campanhaId] }),
  })
}
