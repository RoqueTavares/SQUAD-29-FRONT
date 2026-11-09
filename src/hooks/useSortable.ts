import { useMemo, useState } from 'react'

export type SortDirection = 'asc' | 'desc'

interface UseSortableOptions<K extends string> {
  initialKey?: K
  initialDirection?: SortDirection
}

function comparar(a: string | number, b: string | number): number {
  if (typeof a === 'string' && typeof b === 'string') {
    return a.localeCompare(b, 'pt-BR', { sensitivity: 'base', numeric: true })
  }
  return a < b ? -1 : a > b ? 1 : 0
}

export function useSortable<T, K extends string>(
  items: T[],
  getValue: (item: T, key: K) => string | number,
  options?: UseSortableOptions<K>
) {
  const [sortKey, setSortKey] = useState<K | null>(options?.initialKey ?? null)
  const [direction, setDirection] = useState<SortDirection>(options?.initialDirection ?? 'asc')

  const sorted = useMemo(() => {
    if (!sortKey) return items
    const fator = direction === 'asc' ? 1 : -1
    return [...items].sort((a, b) => fator * comparar(getValue(a, sortKey), getValue(b, sortKey)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, sortKey, direction])

  const toggleSort = (key: K) => {
    if (sortKey === key) {
      setDirection((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setDirection('asc')
    }
  }

  return { sorted, sortKey, direction, toggleSort }
}
