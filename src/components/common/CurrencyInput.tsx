import { formatCurrency } from '@/lib/utils'
import { inputClass } from './form'

interface CurrencyInputProps {
  id?: string
  /** Valor em reais (ex.: 19.9 para "R$ 19,90"). */
  value: number | null
  onChange: (value: number) => void
  disabled?: boolean
  placeholder?: string
}

/** Input com máscara de moeda (R$): digita só números, o cursor sempre entra pelos centavos. */
export function CurrencyInput({ id, value, onChange, disabled, placeholder }: CurrencyInputProps) {
  const exibido = value ? formatCurrency(value) : ''

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const centavos = Number(e.target.value.replace(/\D/g, '') || '0')
    onChange(centavos / 100)
  }

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      className={inputClass}
      value={exibido}
      onChange={handleChange}
      disabled={disabled}
      placeholder={placeholder ?? 'R$ 0,00'}
    />
  )
}
