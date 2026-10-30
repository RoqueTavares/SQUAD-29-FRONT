import { useMutation, useQuery } from '@tanstack/react-query'
import { listarVouchers, obterVoucher, validarVoucher } from '../services/vouchers.service'
import type { StatusVoucher } from '../types'

/** O filtro de status vai para a API (GET /vouchers?status=...), por isso entra na chave. */
export function useVouchers(status?: StatusVoucher) {
  return useQuery({ queryKey: ['vouchers', status ?? 'todos'], queryFn: () => listarVouchers(status) })
}

export function useVoucher(id: string) {
  return useQuery({ queryKey: ['vouchers', 'detalhe', id], queryFn: () => obterVoucher(id) })
}

export function useValidarVoucher() {
  return useMutation({ mutationFn: validarVoucher })
}
