import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

function paraData(valor: string | Date): Date | null {
  const data = new Date(valor)
  return Number.isNaN(data.getTime()) ? null : data
}

/** Data de um instante (ex.: data de geração, de uso) no fuso do navegador. */
export function formatDate(date: string | Date | null | undefined): string {
  const data = date ? paraData(date) : null
  return data ? new Intl.DateTimeFormat('pt-BR').format(data) : '—'
}

export function formatDateTime(date: string | Date | null | undefined): string {
  const data = date ? paraData(date) : null
  return data
    ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(data)
    : '—'
}

/**
 * Data de calendário (início/fim de campanha, validade). A API grava meia-noite UTC; formatar em UTC
 * evita exibir o dia anterior em fusos negativos como o do Brasil.
 */
export function formatDateOnly(date: string | Date | null | undefined): string {
  const data = date ? paraData(date) : null
  return data ? new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(data) : '—'
}

/** `<input type="date">` (yyyy-mm-dd) → ISO em UTC aceito pela API (timestamptz exige Kind=Utc). */
export function dataInputParaIso(valor: string): string {
  return `${valor}T00:00:00Z`
}

/** ISO da API → valor de `<input type="date">` (yyyy-mm-dd), sem deslocamento de fuso. */
export function isoParaDataInput(iso: string | null | undefined): string {
  return iso ? iso.slice(0, 10) : ''
}

/** Data de hoje (fuso local) no formato yyyy-MM-dd, o mesmo de `<input type="date">`. */
export function hojeParaDataInput(): string {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

export function formatCurrency(value: number | null | undefined): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value ?? 0)
}

/** Interpreta número digitado no padrão brasileiro ("1.234,56" ou "12,5"); `null` se inválido. */
export function parseDecimalBR(valor: string): number | null {
  const limpo = valor.trim().replace(/\s/g, '')
  if (!limpo) return null
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo
  if (!/^\d+(\.\d+)?$/.test(normalizado)) return null
  const numero = Number(normalizado)
  return Number.isFinite(numero) ? numero : null
}

export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, '')
}

export function formatCpf(valor: string): string {
  const d = somenteDigitos(valor).slice(0, 11)
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2')
}

export function formatCnpj(valor: string): string {
  const d = somenteDigitos(valor).slice(0, 14)
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

/** Mascara o CPF para exibição (LGPD): ***.456.789-** */
export function mascararCpf(cpf: string): string {
  const d = somenteDigitos(cpf)
  if (d.length !== 11) return cpf
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`
}

export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function ehUuid(valor: string): boolean {
  return UUID_REGEX.test(valor.trim())
}
