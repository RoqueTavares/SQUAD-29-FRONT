import { useMutation, useQuery } from '@tanstack/react-query'
import {
  listarVouchers,
  listarVouchersDoCliente,
  obterVoucher,
  validarVoucher,
} from '../services/vouchers.service'
import type { StatusVoucher } from '../types'

/** O filtro de status vai para a API (GET /vouchers?status=...), por isso entra na chave. */
export function useVouchers(status?: StatusVoucher) {
  return useQuery({ queryKey: ['vouchers', status ?? 'todos'], queryFn: () => listarVouchers(status) })
}

export function useVoucher(id: string) {
  return useQuery({ queryKey: ['vouchers', 'detalhe', id], queryFn: () => obterVoucher(id) })
}

/** Fica sob a chave ['vouchers'], então recarrega quando uma compra usa ou gera voucher. */
export function useVouchersDoCliente(
  clienteId: string | undefined,
  filtros: { status?: StatusVoucher; page: number; pageSize: number }
) {
  return useQuery({
    queryKey: ['vouchers', 'cliente', clienteId, filtros],
    queryFn: () => listarVouchersDoCliente(clienteId!, filtros),
    enabled: !!clienteId,
  })
}

export function useValidarVoucher() {
  return useMutation({ mutationFn: validarVoucher })
}
