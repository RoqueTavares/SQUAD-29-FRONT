import { useMutation } from '@tanstack/react-query'
import { buscarClientePorCpf, criarOuSincronizarCliente } from '../services/clientes.service'

export function useBuscarClientePorCpf() {
  return useMutation({ mutationFn: (cpf: string) => buscarClientePorCpf(cpf) })
}

export function useCriarOuSincronizarCliente() {
  return useMutation({
    mutationFn: ({ cpf, nome }: { cpf: string; nome: string }) => criarOuSincronizarCliente(cpf, nome),
  })
}
