import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Check, X } from 'lucide-react'
import { Card, InfoGrid } from '@/components/common/Card'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { ErrorState, LoadingState } from '@/components/common/EmptyState'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  FieldError,
  FieldLabel,
  textareaClass,
} from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { usePermissao } from '@/features/auth/usePermissao'
import { PERMISSOES } from '@/features/auth/perfis'
import { getErrorList, getErrorMessage } from '@/lib/api-error'
import { formatCurrency, formatDateOnly } from '@/lib/utils'
import { tomStatusCampanha } from '@/lib/status'
import { aprovarSolicitacao, obterSolicitacao, rejeitarSolicitacao } from '../services/solicitacoes.service'
import { STATUS_AGUARDANDO } from '../types'

export default function DetalheSolicitacaoPage() {
  const { id = '' } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const { can } = usePermissao()
  const podeDecidir = can(PERMISSOES.campanhasAprovar)

  const [confirmandoAprovacao, setConfirmandoAprovacao] = useState(false)
  const [rejeitando, setRejeitando] = useState(false)
  const [pendencias, setPendencias] = useState<string[]>([])
  const [justificativa, setJustificativa] = useState('')
  const [erroJustificativa, setErroJustificativa] = useState('')

  const { data: s, isLoading, isError, error } = useQuery({
    queryKey: ['solicitacoes', 'detalhe', id],
    queryFn: () => obterSolicitacao(id),
    enabled: !!id,
  })

  const aposDecisao = () => {
    void queryClient.invalidateQueries({ queryKey: ['solicitacoes'] })
    void queryClient.invalidateQueries({ queryKey: ['campanhas'] })
  }

  const aprovar = useMutation({
    mutationFn: () => aprovarSolicitacao(id),
    onSuccess: () => {
      aposDecisao()
      setPendencias([])
      showToast('Campanha aprovada e publicada.')
      setConfirmandoAprovacao(false)
    },
    onError: (err) => {
      const lista = getErrorList(err)
      if (lista.length > 1) {
        setPendencias(lista)
        showToast('A campanha tem pendências que bloqueiam a aprovação.', 'error')
      } else {
        setPendencias([])
        showToast(getErrorMessage(err, 'Não foi possível aprovar a campanha.'), 'error')
      }
      setConfirmandoAprovacao(false)
    },
  })

  const rejeitar = useMutation({
    mutationFn: () => rejeitarSolicitacao(id, justificativa.trim()),
    onSuccess: () => {
      aposDecisao()
      showToast('Campanha rejeitada.')
      setRejeitando(false)
      setJustificativa('')
    },
    onError: (err) => showToast(getErrorMessage(err, 'Não foi possível rejeitar a campanha.'), 'error'),
  })

  function confirmarRejeicao() {
    if (!justificativa.trim()) {
      setErroJustificativa('Informe a justificativa da rejeição.')
      return
    }
    setErroJustificativa('')
    rejeitar.mutate()
  }

  const voltar = (
    <Link
      to="/aprovacao"
      className="mb-3 inline-flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-800"
    >
      <ArrowLeft size={14} aria-hidden="true" />
      Voltar para a fila
    </Link>
  )

  if (isLoading) return <LoadingState message="Carregando solicitação…" />
  if (isError || !s) {
    return (
      <div className="space-y-4">
        {voltar}
        <Card>
          <ErrorState message={getErrorMessage(error, 'Solicitação não encontrada.')} />
        </Card>
      </div>
    )
  }

  const pendente = s.status === STATUS_AGUARDANDO

  return (
    <div className="space-y-6">
      <div>
        {voltar}
        <PageHeader
          title={s.nome}
          description={
            <span className="flex flex-wrap items-center gap-2">
              <StatusBadge tom={tomStatusCampanha(s.status)}>{s.status}</StatusBadge>
              <span>
                Enviada por {s.administrador.nome} ({s.administrador.email})
              </span>
            </span>
          }
          action={
            pendente &&
            podeDecidir && (
              <div className="flex gap-2">
                <button type="button" onClick={() => setRejeitando(true)} className={btnSecondary}>
                  <X size={15} aria-hidden="true" />
                  Rejeitar
                </button>
                <button type="button" onClick={() => setConfirmandoAprovacao(true)} className={btnPrimary}>
                  <Check size={15} aria-hidden="true" />
                  Aprovar
                </button>
              </div>
            )
          }
        />
      </div>

      {pendente && !podeDecidir && (
        <p role="status" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          Você não tem permissão para aprovar ou rejeitar solicitações.
        </p>
      )}

      {pendencias.length > 0 && (
        <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p className="font-semibold">Pendências que bloqueiam a aprovação:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {pendencias.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-red-600">
            Peça a quem criou a campanha para completar as regras e restrições, ou rejeite a solicitação.
          </p>
        </div>
      )}

      <Card flush title="Dados da campanha">
        <InfoGrid
          items={[
            { label: 'Descrição', value: s.descricao || '—' },
            { label: 'Benefício', value: s.beneficio.nome },
            {
              label: 'Vigência',
              value: `${formatDateOnly(s.periodo.dataInicio)} a ${formatDateOnly(s.periodo.dataFim)}`,
            },
          ]}
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Regras de elegibilidade">
          {s.regras.length === 0 ? (
            <p className="text-sm text-slate-400">Nenhuma regra cadastrada — a aprovação será bloqueada.</p>
          ) : (
            <ul className="space-y-2">
              {s.regras.map((r) => (
                <li key={r.id} className="rounded-xl bg-slate-50 px-4 py-3">
                  <p className="text-sm font-semibold text-slate-800">{r.tipo}</p>
                  <p className="text-xs text-slate-500">
                    {r.descricao || (r.valor != null ? formatCurrency(r.valor) : '')}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Restrições de uso">
          {!s.restricoes ? (
            <p className="text-sm text-slate-400">Nenhuma restrição cadastrada — a aprovação será bloqueada.</p>
          ) : (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Valor mínimo</dt>
                <dd className="font-medium text-slate-800">
                  {s.restricoes.valorMinimo == null ? '—' : formatCurrency(s.restricoes.valorMinimo)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Limite por cliente</dt>
                <dd className="font-medium text-slate-800">{s.restricoes.limiteUsoCliente ?? '—'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Validade do voucher</dt>
                <dd className="font-medium text-slate-800">
                  {formatDateOnly(s.restricoes.dataInicioValidade)} a {formatDateOnly(s.restricoes.dataFimValidade)}
                </dd>
              </div>
            </dl>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmandoAprovacao}
        title="Aprovar campanha"
        message={`Ao aprovar, a campanha "${s.nome}" será publicada e poderá gerar vouchers. Deseja continuar?`}
        confirmLabel="Aprovar"
        loading={aprovar.isPending}
        onConfirm={() => aprovar.mutate()}
        onCancel={() => setConfirmandoAprovacao(false)}
      />

      <Modal open={rejeitando} onClose={() => setRejeitando(false)} title="Rejeitar campanha">
        <div className="space-y-4">
          <div>
            <FieldLabel htmlFor="justificativa">Justificativa da rejeição *</FieldLabel>
            <textarea
              id="justificativa"
              rows={4}
              className={textareaClass}
              placeholder="Explique o motivo para o solicitante."
              value={justificativa}
              onChange={(e) => setJustificativa(e.target.value)}
            />
            <FieldError message={erroJustificativa} />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setRejeitando(false)} disabled={rejeitar.isPending} className={btnSecondary}>
              Cancelar
            </button>
            <button type="button" onClick={confirmarRejeicao} disabled={rejeitar.isPending} className={btnDanger}>
              {rejeitar.isPending ? 'Aguarde…' : 'Rejeitar campanha'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
