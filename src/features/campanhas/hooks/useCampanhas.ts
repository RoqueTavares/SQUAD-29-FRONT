import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  alterarStatusCampanha,
  obterCampanha,
} from '../services/campanhas.service'
import { obterDesempenhoCampanha } from '../services/desempenhoCampanha.service'

export function useCampanha(id: string) {
  return useQuery({ queryKey: ['campanhas', id], queryFn: () => obterCampanha(id) })
}

export function useDesempenhoCampanha(id: string) {
  return useQuery({
    queryKey: ['campanhas', id, 'desempenho'],
    queryFn: () => obterDesempenhoCampanha(id),
    enabled: Boolean(id),
    staleTime: 0,
    refetchOnMount: 'always',
  })
}

export function useAlterarStatusCampanha(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (novoStatus: 'Ativa' | 'Inativa') => alterarStatusCampanha(id, novoStatus),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campanhas', id] }),
  })
}
