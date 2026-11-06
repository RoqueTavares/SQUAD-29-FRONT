import { z } from 'zod'
import type { TipoBeneficio } from '@/features/tipos-beneficio/types'

export type { TipoBeneficio }

export interface TipoRegra {
  id: string
  nome: string
  descricao: string
}

export interface CampoParametro {
  id: string
  tipo_regra_id: string
  chave: string
  rotulo: string
  tipo_dado: string
  obrigatorio: boolean
}

export interface CampanhaRegra {
  id: string
  campanha_id: string
  tipo_regra_id: string
  configuracao: Record<string, unknown>
  tipo_regra?: TipoRegra
}

export interface Campanha {
  id: string
  nome: string
  descricao: string
  data_inicio: string
  data_fim: string
  // PENDENTE: valores possíveis de status ainda em definição pelo time
  status: string
  grupo_lojas_id: string
  tipo_beneficio_id: string
  tipo_beneficio?: TipoBeneficio
  regras?: CampanhaRegra[]
}

export interface CriarCampanhaDto {
  nome: string
  descricao: string
  data_inicio: string
  data_fim: string
  grupo_lojas_id: string
  tipo_beneficio_id: string
  loja_ids: string[]
  canal_ids: string[]
}

// F09: status do ciclo de vida da campanha (StatusCampanha, SQUAD-29-BACK/RSIV.Domain.Enums).
// TODO (igual ao comentário do backend): lista ainda em definição pelo time, não assumir fechada.
export const STATUS_CAMPANHA = [
  'Rascunho',
  'Aguardando análise',
  'Aprovada',
  'Rejeitada',
  'Ativa',
  'Inativa',
] as const
export type StatusCampanha = (typeof STATUS_CAMPANHA)[number]

// F14/B15: restrição só pode ser editada antes da publicação (ObterCampanhaEditavelAsync,
// RestricaoCampanhaService no SQUAD-29-BACK bloqueia só quando a campanha já tem DataPublicacao
// ou está Ativa/Inativa). DataPublicacao é gravada exatamente junto com a Aprovação
// (SolicitacaoDecisaoService.AprovarAsync), nunca na Rejeição — por isso "Rejeitada" ainda entra
// aqui: dá pra corrigir a restrição e reenviar. Simplificamos pelo status porque o mock não
// modela DataPublicacao; se um dia ela existir aqui, trocar esta checagem por `data_publicacao === null`.
export const STATUS_CAMPANHA_EDITAVEL: ReadonlyArray<StatusCampanha> = [
  'Rascunho',
  'Aguardando análise',
  'Rejeitada',
]

/**
 * Campanha como a tela de detalhe (F09) precisa. `beneficio`, `vouchers_total` e
 * `vouchers_usados` ainda não são expostos pelo `GET /campanhas/{id}` real — o SQUAD-29-BACK não
 * tem endpoint de Voucher ainda. Seguem aqui só para manter os cards já existentes na tela.
 */
export interface CampanhaDetalhe {
  id: string
  nome: string
  data_inicio: string
  data_fim: string
  status: StatusCampanha
  beneficio: string
  vouchers_total: number
  vouchers_usados: number
  // F22: bandeira (grupo de lojas) e lojas participantes da campanha
  grupo_lojas_id: string
  loja_ids: string[]
}

export interface DesempenhoCampanha {
  vouchers_gerados: number
  vouchers_utilizados: number
  vouchers_expirados: number
  clientes_contemplados: number
}

/**
 * F14: restrições de uso da campanha (RestricaoCampanha + Campanha_Canal, SQUAD-29-BACK).
 * Campos `null`/vazio significam "não configurado" — e bloqueiam a aprovação da solicitação
 * (ver CampanhaPublicacaoValidator), por isso o formulário trata todos como obrigatórios.
 *
 * `canais` aqui é só uma lista de ids (o que a UI precisa). O `RestricaoResponse` real devolve
 * `canais` como lista de objetos `{ id, nome }` (CanalRestricaoResponse) — ao integrar, mapear
 * `response.canais.map(c => c.id)` pra este formato. Já o `SalvarRestricaoRequest` (POST/PUT)
 * espera `canais` como lista de ids, igual este tipo — nenhuma conversão necessária na escrita.
 */
export interface RestricaoCampanha {
  campanha_id: string
  valor_minimo: number | null
  limite_uso_cliente: number | null
  data_inicio_validade: string | null
  data_fim_validade: string | null
  canais: string[]
}

export const restricaoFormSchema = z
  .object({
    valor_minimo: z.coerce.number<number>().min(0, 'O valor mínimo deve ser maior ou igual a zero.'),
    limite_uso_cliente: z.coerce
      .number<number>()
      .int('Informe um número inteiro.')
      .min(1, 'O limite de uso por cliente deve ser maior ou igual a 1.'),
    data_inicio_validade: z.string().min(1, 'Informe o início da validade.'),
    data_fim_validade: z.string().min(1, 'Informe o fim da validade.'),
    canais: z.array(z.string()),
  })
  .refine((dados) => dados.data_inicio_validade <= dados.data_fim_validade, {
    message: 'A data de início não pode ser posterior à data de fim.',
    path: ['data_fim_validade'],
  })

export type RestricaoFormValues = z.infer<typeof restricaoFormSchema>
export type RestricaoFormInput = z.input<typeof restricaoFormSchema>