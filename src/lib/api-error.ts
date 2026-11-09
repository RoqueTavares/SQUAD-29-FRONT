import { isAxiosError } from 'axios'

interface ErroDetalhe {
  campo?: string | null
  codigo?: string
  mensagem?: string
}

interface ErroResponseApi {
  erros?: ErroDetalhe[]
  mensagem?: string
  message?: string
}

function extrairMensagem(data: ErroResponseApi): string | undefined {
  if (data.erros?.length) {
    return data.erros.map((e) => e.mensagem).filter(Boolean).join('; ')
  }
  return data.mensagem ?? data.message
}

/** Lista de mensagens do erro: aceita `erros[]` estruturado ou uma string única separada por ';'. */
export function getErrorList(error: unknown): string[] {
  if (!isAxiosError(error)) return []
  const data = error.response?.data as ErroResponseApi | undefined
  if (!data) return []
  const bruto = data.erros?.length
    ? data.erros.map((e) => e.mensagem ?? '')
    : (data.mensagem ?? data.message ?? '').split(';')
  return bruto.map((m) => m.trim()).filter(Boolean)
}

export function getErrorMessage(error: unknown, fallback = 'Ocorreu um erro inesperado.'): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as ErroResponseApi | undefined
    if (data) {
      const msg = extrairMensagem(data)
      if (msg) return msg
    }
    if (error.code === 'ERR_NETWORK') return 'Não foi possível conectar ao servidor.'
    if (error.response?.status === 401) return 'Sessão expirada. Faça login novamente.'
    if (error.response?.status === 403) return 'Sem permissão para realizar esta ação.'
    if (error.response?.status === 404) return 'Registro não encontrado.'
    if (error.response?.status === 429) return 'Muitas requisições. Tente novamente em instantes.'
    if (error.response && error.response.status >= 500) {
      return 'Serviço temporariamente indisponível. Tente novamente em instantes.'
    }
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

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
    const status = (error as { status: unknown }).status
    return typeof status === 'number' && status >= 500
  }
  return false
}
