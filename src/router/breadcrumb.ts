import { useMatches } from 'react-router-dom'

export interface Breadcrumb {
  label: string
  to?: string
}

interface HandleComBreadcrumb {
  breadcrumb?: Breadcrumb[]
}

/** Trilha da rota mais específica que declarou `handle.breadcrumb`. */
export function useBreadcrumb(): Breadcrumb[] {
  const matches = useMatches()
  for (let i = matches.length - 1; i >= 0; i--) {
    const handle = matches[i].handle as HandleComBreadcrumb | undefined
    if (handle?.breadcrumb) return handle.breadcrumb
  }
  return []
}
