import axios from 'axios'
import { avisarSessaoExpirada, limparSessao } from '@/lib/sessao'

// Os cookies de sessão (HttpOnly) acompanham as requisições; por isso `withCredentials`.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

// Rotas de autenticação não disparam renovação: um 401 nelas é resposta normal.
const ROTAS_DE_AUTENTICACAO = ['/auth/login', '/auth/refresh', '/auth/logout', '/auth/me']

const requisicoesRenovadas = new WeakSet<object>()
let renovacaoEmAndamento: Promise<void> | null = null

// Várias requisições podem receber 401 ao mesmo tempo; todas aguardam a mesma renovação.
function renovarSessao(): Promise<void> {
  renovacaoEmAndamento ??= api
    .post('/auth/refresh')
    .then(() => undefined)
    .finally(() => {
      renovacaoEmAndamento = null
    })

  return renovacaoEmAndamento
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const requisicao = error.config
    const ehRotaDeAutenticacao = ROTAS_DE_AUTENTICACAO.some((rota) => requisicao?.url?.startsWith(rota))

    if (error.response?.status !== 401 || !requisicao || ehRotaDeAutenticacao) {
      return Promise.reject(error)
    }

    if (!requisicoesRenovadas.has(requisicao)) {
      requisicoesRenovadas.add(requisicao)
      try {
        await renovarSessao()
        return api(requisicao)
      } catch {
        // Sem refresh válido: a sessão acabou e o fluxo abaixo encerra o acesso.
      }
    }

    limparSessao()
    avisarSessaoExpirada()
    return Promise.reject(error)
  }
)
