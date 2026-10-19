import type { TipoBeneficio } from '@/features/tipos-beneficio/types'

export type { TipoBeneficio }

export interface TipoRegra {
  id: string
  nome: string
  descricao: string
}

export interface CampoParametro {
  id: string
  tipo_regra_id: string
  chave: string
  rotulo: string
  tipo_dado: string
  obrigatorio: boolean
}

export interface CampanhaRegra {
  id: string
  campanha_id: string
  tipo_regra_id: string
  configuracao: Record<string, unknown>
  tipo_regra?: TipoRegra
}

export interface Campanha {
  id: string
  nome: string
  descricao: string
  data_inicio: string
  data_fim: string
  // PENDENTE: valores possíveis de status ainda em definição pelo time
  status: string
  grupo_lojas_id: string
  tipo_beneficio_id: string
  tipo_beneficio?: TipoBeneficio
  regras?: CampanhaRegra[]
}

export interface CriarCampanhaDto {
  nome: string
  descricao: string
  data_inicio: string
  data_fim: string
  grupo_lojas_id: string
  tipo_beneficio_id: string
  loja_ids: string[]
  canal_ids: string[]
}