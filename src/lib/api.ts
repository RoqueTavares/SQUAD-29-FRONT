import axios from 'axios'
import { avisarSessaoExpirada } from '@/lib/sessao'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      avisarSessaoExpirada()
    }
    return Promise.reject(error)
  }
)
