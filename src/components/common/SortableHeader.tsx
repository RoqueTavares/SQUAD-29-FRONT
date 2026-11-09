import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react'
import type { SortDirection } from '@/hooks/useSortable'

interface SortableHeaderProps<K extends string> {
  label: string
  sortKey: K
  activeKey: K | null
  direction: SortDirection
  onSort: (key: K) => void
  align?: 'left' | 'right'
}

export function SortableHeader<K extends string>({
  label,
  sortKey,
  activeKey,
  direction,
  onSort,
  align = 'left',
}: SortableHeaderProps<K>) {
  const isActive = activeKey === sortKey
  const Icon = isActive ? (direction === 'asc' ? ChevronUp : ChevronDown) : ChevronsUpDown

  return (
    <th
      scope="col"
      aria-sort={isActive ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`inline-flex items-center gap-1 transition-colors hover:text-slate-700 ${
          isActive ? 'text-slate-700' : ''
        }`}
      >
        {label}
        <Icon size={13} className={isActive ? 'text-blue-600' : 'text-slate-400'} />
      </button>
    </th>
  )
}
