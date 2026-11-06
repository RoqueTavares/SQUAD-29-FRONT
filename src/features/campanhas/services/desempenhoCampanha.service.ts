import { api } from '@/lib/api'
import {
  endpointDesempenhoCampanha,
  validarDesempenhoCampanha,
} from './desempenho'
import type { DesempenhoCampanha } from '../types'

/** Requer GET /campanhas/{id}/desempenho no backend. */
export async function obterDesempenhoCampanha(id: string): Promise<DesempenhoCampanha> {
  const { data } = await api.get<unknown>(endpointDesempenhoCampanha(id))
  return validarDesempenhoCampanha(data)
}
