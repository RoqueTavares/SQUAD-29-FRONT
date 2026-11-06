import { useMutation, useQuery } from '@tanstack/react-query'
import {
  buscarClientePorCpf,
  criarOuSincronizarCliente,
  obterCliente,
} from '../services/clientes.service'

export function useCliente(id: string | undefined) {
  return useQuery({
    queryKey: ['clientes', id],
    queryFn: () => obterCliente(id!),
    enabled: !!id,
  })
}

export function useBuscarClientePorCpf() {
  return useMutation({ mutationFn: (cpf: string) => buscarClientePorCpf(cpf) })
}

export function useCriarOuSincronizarCliente() {
  return useMutation({
    mutationFn: ({ cpf, nome }: { cpf: string; nome: string }) =>
      criarOuSincronizarCliente(cpf, nome),
  })
}
