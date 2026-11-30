export type CelulaCsv = string | number | null | undefined

// Ponto e vírgula e vírgula decimal: é o que o Excel em pt-BR espera ao abrir o arquivo.
const SEPARADOR = ';'
const QUEBRA_LINHA = String.fromCharCode(13, 10) // CRLF

// Byte order mark UTF-8, gerado por código para não depender de caractere invisível no fonte.
export const BOM_UTF8 = String.fromCharCode(0xfeff)

function escaparCelula(valor: CelulaCsv): string {
  if (valor == null) return ''
  const texto =
    typeof valor === 'number'
      ? valor.toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: false })
      : valor
  return /[";\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto
}

/** Monta o CSV com BOM UTF-8 (acentos corretos no Excel) e quebras de linha CRLF. */
export function gerarCsv(cabecalho: string[], linhas: CelulaCsv[][]): string {
  const corpo = [cabecalho, ...linhas]
    .map((linha) => linha.map(escaparCelula).join(SEPARADOR))
    .join(QUEBRA_LINHA)
  return BOM_UTF8 + corpo + QUEBRA_LINHA
}

export function baixarCsv(nomeArquivo: string, conteudo: string): void {
  const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = nomeArquivo
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
