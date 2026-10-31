export interface VoucherCancelavel {
  id: string
  codigo: string
  status: string
}

export class ErroVoucher extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message)
    this.name = 'ErroVoucher'
  }
}

/** MOCK: o fluxo de vouchers ainda não está integrado ao backend. */
export async function cancelarVoucher(voucher: VoucherCancelavel): Promise<VoucherCancelavel> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  if (voucher.status !== 'Disponível') {
    throw new ErroVoucher('O voucher não está mais disponível para cancelamento.', 409)
  }
  return { ...voucher, status: 'Cancelado' }
}
