import { useQuery } from '@tanstack/react-query'
import { listarHistoricoVoucher, listarVouchersPorCliente, obterVoucherPorCodigo } from '../services/vouchers.service'

export function useVouchersDoCliente(clienteId: string, status?: string) {
  return useQuery({
    queryKey: ['vouchers', 'cliente', clienteId, status ?? null],
    queryFn: () => listarVouchersPorCliente(clienteId, status),
    enabled: !!clienteId,
  })
}

export function useVoucherPorCodigo(codigo: string) {
  return useQuery({
    queryKey: ['vouchers', 'codigo', codigo],
    queryFn: () => obterVoucherPorCodigo(codigo),
    enabled: !!codigo,
  })
}

export function useHistoricoVoucher(codigo: string) {
  return useQuery({
    queryKey: ['vouchers', 'historico', codigo],
    queryFn: () => listarHistoricoVoucher(codigo),
    enabled: !!codigo,
  })
}
