import axios from 'axios'
import { isServiceUnavailableError } from '@/lib/api-error'
import { avisarSessaoExpirada } from '@/lib/sessao'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      avisarSessaoExpirada()
    }
    if (isServiceUnavailableError(error) && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('app:service-unavailable'))
    }
    return Promise.reject(error)
  }
)
