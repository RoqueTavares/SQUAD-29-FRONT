import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  aprovarSolicitacao,
  listarSolicitacoes,
  obterSolicitacao,
  rejeitarSolicitacao,
} from '../services/solicitacoes.service'
import { statusHttp } from '../erros'

export function useSolicitacoes() {
  return useQuery({ queryKey: ['solicitacoes'], queryFn: listarSolicitacoes })
}

export function useSolicitacao(id: string) {
  return useQuery({ queryKey: ['solicitacoes', id], queryFn: () => obterSolicitacao(id) })
}

// Após decidir, recarrega a lista e o detalhe (ambos ficam sob a chave ['solicitacoes']).
// No 409 (outro gestor já decidiu) também recarrega, para a tela mostrar a decisão registrada.
function useDecisao<TVars>(mutationFn: (vars: TVars) => Promise<unknown>) {
  const queryClient = useQueryClient()
  const recarregar = () => queryClient.invalidateQueries({ queryKey: ['solicitacoes'] })
  return useMutation({
    mutationFn,
    onSuccess: recarregar,
    onError: (err) => {
      if (statusHttp(err) === 409) return recarregar()
    },
  })
}

export function useAprovarSolicitacao() {
  return useDecisao(({ id, gestorNome }: { id: string; gestorNome: string }) =>
    aprovarSolicitacao(id, gestorNome)
  )
}

export function useRejeitarSolicitacao() {
  return useDecisao(
    ({ id, gestorNome, justificativa }: { id: string; gestorNome: string; justificativa: string }) =>
      rejeitarSolicitacao(id, gestorNome, justificativa)
  )
}
