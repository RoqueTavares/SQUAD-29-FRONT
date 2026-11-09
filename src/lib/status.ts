import type { Tom } from '@/components/common/StatusBadge'

// PENDENTE: os valores de status ainda estão em definição pelo time — qualquer valor
// desconhecido cai no tom neutro em vez de quebrar a tela.
const normalizar = (valor: string) => valor.trim().toLowerCase()

export function tomStatusCampanha(status: string): Tom {
  switch (normalizar(status)) {
    case 'aprovada':
    case 'ativa':
      return 'success'
    case 'aguardando análise':
    case 'aguardando analise':
    case 'pendente':
      return 'warning'
    case 'rejeitada':
      return 'danger'
    case 'rascunho':
      return 'muted'
    default:
      return 'neutral'
  }
}

export function tomSituacaoCampanha(situacao: string): Tom {
  switch (normalizar(situacao)) {
    case 'ativa':
      return 'success'
    case 'agendada':
      return 'info'
    case 'encerrada':
      return 'neutral'
    default:
      return 'muted'
  }
}

export function tomStatusVoucher(status: string): Tom {
  switch (normalizar(status)) {
    case 'disponível':
    case 'disponivel':
      return 'success'
    case 'utilizado':
      return 'info'
    case 'expirado':
      return 'warning'
    case 'cancelado':
      return 'danger'
    default:
      return 'neutral'
  }
}

export function tomStatusCadastro(status: string): Tom {
  return normalizar(status) === 'ativo' ? 'success' : 'neutral'
}

export const STATUS_CADASTRO_OPCOES = ['Ativo', 'Inativo'] as const
