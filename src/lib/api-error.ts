import { isAxiosError } from 'axios'

export function isServiceUnavailableError(error: unknown): boolean {
  if (isAxiosError(error)) {
    return (
      (error.response?.status !== undefined && error.response.status >= 500) ||
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT' ||
      /timeout|timed out/i.test(error.message)
    )
  }

  if (error instanceof Error && /timeout|timed out/i.test(error.message)) return true

  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = error.status
    return typeof status === 'number' && status >= 500
  }

  return false
}

export function getErrorMessage(error: unknown, fallback = 'Ocorreu um erro inesperado.'): string {
  if (isAxiosError(error)) {
    if (isServiceUnavailableError(error)) {
      return 'Serviço temporariamente indisponível. Tente novamente.'
    }

    // Formato real da API (RSIV.Api.Errors.ErroResponse, no repositório SQUAD-29-BACK):
    // { "erros": [{ "campo": "...", "codigo": "...", "mensagem": "..." }] }.
    const data = error.response?.data as
      | { erros?: Array<{ mensagem?: string }>; mensagem?: string; message?: string }
      | undefined
    if (data?.erros?.[0]?.mensagem) return data.erros[0].mensagem
    if (data?.mensagem) return data.mensagem
    if (data?.message) return data.message
    if (error.code === 'ERR_NETWORK') return 'Não foi possível conectar ao servidor.'
    if (error.response?.status === 401) return 'Sessão expirada. Faça login novamente.'
    if (error.response?.status === 404) return 'Registro não encontrado.'
    if (error.response?.status === 429) return 'Muitas requisições. Tente novamente em instantes.'
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}
