import { useMemo, useState } from 'react'

export type SortDirection = 'asc' | 'desc'

interface UseSortableOptions<K extends string> {
  initialKey?: K
  initialDirection?: SortDirection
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
    const copia = [...items]
    copia.sort((a, b) => {
      const va = getValue(a, sortKey)
      const vb = getValue(b, sortKey)
      if (va < vb) return direction === 'asc' ? -1 : 1
      if (va > vb) return direction === 'asc' ? 1 : -1
      return 0
    })
    return copia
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
