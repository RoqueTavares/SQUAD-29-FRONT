import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date))
}

/**
 * Data ISO 8601 só com o dia ("2026-10-14") ou com horário ("2026-10-14T14:30:00Z") → "14/10/2026".
 * Não passa por `Date`, para não deslocar o dia pelo fuso (datas só-dia são interpretadas em UTC).
 */
export function formatDateOnly(iso: string): string {
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}
