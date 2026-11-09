import axios, { type InternalAxiosRequestConfig } from 'axios'
import { avisarSessaoExpirada } from '@/lib/sessao'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
  timeout: 20_000,
})

type RequisicaoComRetry = InternalAxiosRequestConfig & { _tentouRenovar?: boolean }

// Rotas em que um 401 significa "credencial inválida" (e não "token expirado"): não renovar nem deslogar.
const ROTAS_SEM_RENOVACAO = ['/auth/login', '/auth/refresh', '/auth/logout']

let renovacaoEmAndamento: Promise<unknown> | null = null

function renovarSessao() {
  // Single-flight: várias requisições com 401 simultâneas compartilham uma única renovação.
  renovacaoEmAndamento ??= api
    .post('/api/v1/auth/refresh')
    .finally(() => {
      renovacaoEmAndamento = null
    })
  return renovacaoEmAndamento
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original: RequisicaoComRetry | undefined = error.config
    const status = error.response?.status

    if (status !== 401 || !original) return Promise.reject(error)

    const rotaDeAuth = ROTAS_SEM_RENOVACAO.some((rota) => original.url?.includes(rota))
    if (rotaDeAuth) {
      // Falha ao renovar (ou logout): a sessão acabou. Falha de login não mexe na sessão.
      if (original.url?.includes('/auth/refresh')) avisarSessaoExpirada()
      return Promise.reject(error)
    }

    if (original._tentouRenovar) {
      avisarSessaoExpirada()
      return Promise.reject(error)
    }

    original._tentouRenovar = true
    try {
      await renovarSessao()
      return api(original)
    } catch {
      avisarSessaoExpirada()
      return Promise.reject(error)
    }
  }
)
