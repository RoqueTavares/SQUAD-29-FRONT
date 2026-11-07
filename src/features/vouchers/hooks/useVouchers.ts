import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cancelarVoucher,
  listarHistoricoVoucher,
  listarVouchers,
  listarVouchersDoCliente,
  listarVouchersPorCliente,
  obterVoucherPorCodigo,
  validarVoucher,
} from '../services/vouchers.service'

/** F24: o filtro de status vai para a API, por isso entra na chave. */
export function useVouchers(status?: string) {
  return useQuery({
    queryKey: ['vouchers', 'lista', status ?? 'todos'],
    queryFn: () => listarVouchers(status),
  })
}

export function useVouchersDoCliente(clienteId: string, status?: string) {
  return useQuery({
    queryKey: ['vouchers', 'cliente', clienteId, status ?? null],
    queryFn: () => listarVouchersPorCliente(clienteId, status),
    enabled: !!clienteId,
  })
}

/**
 * F21: cartões de "Meus Vouchers", paginados e com benefício e restrições. Fica sob a chave
 * ['vouchers'], então recarrega quando uma compra usa ou gera voucher.
 */
export function useMeusVouchers(
  clienteId: string | undefined,
  filtros: { status?: string; page: number; pageSize: number }
) {
  return useQuery({
    queryKey: ['vouchers', 'meus', clienteId, filtros],
    queryFn: () => listarVouchersDoCliente(clienteId!, filtros),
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

/** F19: o "Aplicar" do checkout (POST /vouchers/validar, sem resgatar). */
export function useValidarVoucher() {
  return useMutation({ mutationFn: validarVoucher })
}

export function useCancelarVoucher() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelarVoucher,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vouchers'] }),
  })
}
