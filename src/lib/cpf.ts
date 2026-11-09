/** Remove tudo que não for dígito (pontos, traço, espaços). */
export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, '')
}

/** "11144477735" ou parcial → aplica a máscara "000.000.000-00" progressivamente. */
export function formatarCpf(valor: string): string {
  return somenteDigitos(valor)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

/** Dígito verificador padrão da Receita Federal (módulo 11). */
function calcularDigitoVerificador(base: string, pesoInicial: number): number {
  let soma = 0
  for (let i = 0; i < base.length; i++) {
    soma += Number(base[i]) * (pesoInicial - i)
  }
  const resto = (soma * 10) % 11
  return resto === 10 ? 0 : resto
}

/** Valida os 11 dígitos e os dois dígitos verificadores (F17: "validação dos dígitos"). */
export function cpfValido(valor: string): boolean {
  const digitos = somenteDigitos(valor)
  if (digitos.length !== 11) return false
  if (/^(\d)\1{10}$/.test(digitos)) return false // ex.: "00000000000", "11111111111"

  const digito1 = calcularDigitoVerificador(digitos.slice(0, 9), 10)
  if (digito1 !== Number(digitos[9])) return false

  const digito2 = calcularDigitoVerificador(digitos.slice(0, 10), 11)
  return digito2 === Number(digitos[10])
}
