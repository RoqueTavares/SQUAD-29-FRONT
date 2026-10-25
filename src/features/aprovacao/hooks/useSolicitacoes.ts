import { useQuery } from '@tanstack/react-query'
import { listarSolicitacoes } from '../services/solicitacoes.service'

export function useSolicitacoes() {
  return useQuery({ queryKey: ['solicitacoes'], queryFn: listarSolicitacoes })
}
