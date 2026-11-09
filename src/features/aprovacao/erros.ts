import { isAxiosError } from 'axios'
import { getErrorMessage } from '@/lib/api-error'

/** Erro do mock com o mesmo código HTTP que a API devolverá (aba 3.2 do documento). */
export class ErroSolicitacao extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ErroSolicitacao'
    this.status = status
  }
}

export function statusHttp(err: unknown): number | undefined {
  if (isAxiosError(err)) return err.response?.status
  if (err instanceof ErroSolicitacao) return err.status
  return undefined
}

/** Mensagem para erros ao aprovar/rejeitar (F12: tratar 409 e 403). */
export function mensagemErroDecisao(err: unknown): string {
  switch (statusHttp(err)) {
    case 409:
      return 'Esta solicitação já foi analisada e não pode mais ser decidida. A tela foi atualizada com a decisão registrada.'
    case 403:
      return 'Você não tem permissão para aprovar ou rejeitar solicitações. Apenas gestores podem tomar essa decisão.'
    default:
      return getErrorMessage(err, 'Não foi possível registrar a decisão. Tente novamente.')
  }
}
