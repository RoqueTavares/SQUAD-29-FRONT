export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface Usuario {
  id: string
  nome: string
  email: string
  perfil: string
  grupo_id: string
}
