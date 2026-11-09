import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Ban, Send } from 'lucide-react'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Modal } from '@/components/common/Modal'
import { useToast } from '@/components/common/ToastProvider'
import { btnPrimary, btnSecondary, btnSmall, btnSmallDanger, btnSmallEdit } from '@/components/common/form'
import { usePermissao } from '@/features/auth/usePermissao'
import { PERMISSOES } from '@/features/auth/perfis'
import { getErrorMessage } from '@/lib/api-error'
import { extrairPendenciasDoErro, inativarCampanha, reenviarCampanha } from '../services/campanhas.service'
import { campanhaPublicada, campanhaRejeitada, type Campanha, type Pendencia } from '../types'

interface AcoesStatusCampanhaProps {
  campanha: Pick<Campanha, 'id' | 'nome' | 'status'>
  /** Botões pequenos para a linha da listagem. */
  compacto?: boolean
}

/** Inativar (campanha publicada) e Reenviar para aprovação (campanha rejeitada), com permissão e confirmação. */
export function AcoesStatusCampanha({ campanha, compacto = false }: AcoesStatusCampanhaProps) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const { can } = usePermissao()

  const [inativando, setInativando] = useState(false)
  const [reenviando, setReenviando] = useState(false)
  const [pendencias, setPendencias] = useState<Pendencia[]>([])

  const podeInativar = campanhaPublicada(campanha.status) && can(PERMISSOES.campanhasEditar)
  const podeReenviar = campanhaRejeitada(campanha.status) && can(PERMISSOES.campanhasEnviarAprovacao)

  const invalidar = () => {
    void queryClient.invalidateQueries({ queryKey: ['campanhas'] })
    void queryClient.invalidateQueries({ queryKey: ['solicitacoes'] })
  }

  const inativar = useMutation({
    mutationFn: () => inativarCampanha(campanha.id),
    onSuccess: () => {
      invalidar()
      showToast('Campanha inativada com sucesso.')
      setInativando(false)
    },
    onError: (err) => {
      showToast(getErrorMessage(err, 'Não foi possível inativar a campanha.'), 'error')
      setInativando(false)
    },
  })

  const reenviar = useMutation({
    mutationFn: () => reenviarCampanha(campanha.id),
    onSuccess: () => {
      invalidar()
      showToast('Campanha reenviada para aprovação.')
      setReenviando(false)
    },
    onError: (err) => {
      const lista = extrairPendenciasDoErro(err)
      if (lista.length > 0) {
        setPendencias(lista)
      } else {
        showToast(getErrorMessage(err, 'Não foi possível reenviar a campanha.'), 'error')
      }
      setReenviando(false)
    },
  })

  if (!podeInativar && !podeReenviar) return null

  const estiloReenviar = compacto ? btnSmallEdit : btnPrimary
  const estiloInativar = compacto ? btnSmallDanger : `${btnSmall} px-4 py-2.5 text-sm hover:border-red-200 hover:text-red-600`

  return (
    <>
      {podeReenviar && (
        <button type="button" onClick={() => setReenviando(true)} className={estiloReenviar}>
          <Send size={compacto ? 13 : 14} aria-hidden="true" />
          Reenviar para aprovação
        </button>
      )}
      {podeInativar && (
        <button type="button" onClick={() => setInativando(true)} className={estiloInativar}>
          <Ban size={compacto ? 13 : 14} aria-hidden="true" />
          Inativar
        </button>
      )}

      <ConfirmDialog
        open={inativando}
        title="Inativar campanha"
        message={`Inativar a campanha "${campanha.nome}"? Ela deixa de gerar e aceitar vouchers novos.`}
        confirmLabel="Inativar"
        danger
        loading={inativar.isPending}
        onConfirm={() => inativar.mutate()}
        onCancel={() => setInativando(false)}
      />

      <ConfirmDialog
        open={reenviando}
        title="Reenviar para aprovação"
        message={`Reenviar a campanha "${campanha.nome}" para a fila de aprovação? A justificativa anterior será limpa.`}
        confirmLabel="Reenviar"
        loading={reenviar.isPending}
        onConfirm={() => reenviar.mutate()}
        onCancel={() => setReenviando(false)}
      />

      <Modal
        open={pendencias.length > 0}
        onClose={() => setPendencias([])}
        title="Campanha incompleta"
      >
        <p className="text-sm text-slate-600">
          Não foi possível reenviar &quot;{campanha.nome}&quot;. Resolva as pendências abaixo e tente novamente:
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
          {pendencias.map((p, i) => (
            <li key={`${p.codigo}-${i}`}>{p.mensagem}</li>
          ))}
        </ul>
        <div className="mt-5 flex justify-end">
          <button type="button" onClick={() => setPendencias([])} className={btnSecondary}>
            Fechar
          </button>
        </div>
      </Modal>
    </>
  )
}
