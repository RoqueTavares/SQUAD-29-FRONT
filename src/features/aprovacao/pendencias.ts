import type { SolicitacaoDetalhe } from './types'

export interface Pendencia {
  secao: string
  campo: string
}

/**
 * Configurações obrigatórias que faltam na campanha. Pelas US004 e US005, uma campanha com regras
 * ou restrições incompletas não pode ser publicada — e aprovar publica automaticamente (US002),
 * então a tela bloqueia a aprovação enquanto houver pendência.
 * Compra mínima e limite por cliente são opcionais ("Sem mínimo" / "Sem limite", como no Figma).
 */
export function verificarPendencias(s: SolicitacaoDetalhe): Pendencia[] {
  const pendencias: Pendencia[] = []
  const falta = (secao: string, campo: string) => pendencias.push({ secao, campo })

  if (!s.descricao?.trim()) falta('Informações da campanha', 'Descrição')
  if (s.periodo_inicio > s.periodo_fim) {
    falta('Informações da campanha', 'Data de início posterior à data de término')
  }

  if (!s.beneficio.tipo) falta('Benefício', 'Tipo de benefício')
  if (s.beneficio.tipo && s.beneficio.tipo !== 'Frete grátis' && !s.beneficio.valor) {
    falta('Benefício', 'Valor do benefício')
  }
  if (!s.limite_vouchers) falta('Benefício', 'Limite de vouchers')

  if (!s.mecanica.tipo) falta('Mecânica e regras', 'Tipo de mecânica')
  if (s.mecanica.condicoes.length === 0) falta('Mecânica e regras', 'Condições de elegibilidade')

  if (s.restricoes.canais.length === 0) falta('Restrições de uso', 'Canal permitido')
  if (!s.restricoes.uso_inicio || !s.restricoes.uso_fim) {
    falta('Restrições de uso', 'Período de utilização')
  } else if (s.restricoes.uso_inicio > s.restricoes.uso_fim) {
    falta('Restrições de uso', 'Início do uso posterior ao fim do uso')
  }

  return pendencias
}
