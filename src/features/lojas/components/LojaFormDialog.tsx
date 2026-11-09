import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Modal } from '@/components/common/Modal'
import {
  btnPrimary,
  btnSecondary,
  FieldError,
  FieldLabel,
  inputClass,
  selectClass,
} from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { formatCnpj } from '@/lib/utils'
import { STATUS_CADASTRO_OPCOES } from '@/lib/status'
import { useAtualizarLoja, useCriarLoja, useGruposLojas } from '@/hooks/useCadastros'
import { lojaFormSchema, type Loja, type LojaFormValues } from '../types'
import { ErroConsulta } from '@/components/common/ErroConsulta'
import { usePermissao } from '@/features/auth/usePermissao'
import { PERMISSOES } from '@/features/auth/perfis'

interface LojaFormDialogProps {
  open: boolean
  onClose: () => void
  loja?: Loja | null
}

const VALORES_VAZIOS: LojaFormValues = { nome: '', grupoId: '', cnpj: '', status: 'Ativo' }

export function LojaFormDialog({ open, onClose, loja }: LojaFormDialogProps) {
  const { showToast } = useToast()
  const criarLoja = useCriarLoja()
  const atualizarLoja = useAtualizarLoja()
  const emEdicao = !!loja

  const { can } = usePermissao()
  const gruposQuery = useGruposLojas()
  const grupos = gruposQuery.data ?? []
  const semGrupos = !emEdicao && gruposQuery.isSuccess && grupos.length === 0

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LojaFormValues>({ resolver: zodResolver(lojaFormSchema), defaultValues: VALORES_VAZIOS })

  useEffect(() => {
    if (!open) return
    reset(
      loja
        ? { nome: loja.nome, grupoId: loja.grupoId, cnpj: loja.cnpj ?? '', status: loja.status }
        : VALORES_VAZIOS
    )
  }, [open, loja, reset])

  const onSubmit = async (dados: LojaFormValues) => {
    try {
      const payload = { ...dados, cnpj: dados.cnpj || undefined }
      if (emEdicao && loja) {
        const { nome, cnpj, status } = payload
        await atualizarLoja.mutateAsync({ id: loja.id, dados: { nome, cnpj, status } })
        showToast('Loja atualizada com sucesso.')
      } else {
        await criarLoja.mutateAsync(payload)
        showToast('Loja cadastrada com sucesso.')
      }
      onClose()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  // Mantém no seletor um status legado (texto livre antigo) que não esteja nas opções padrão.
  const statusAtual = loja?.status
  const opcoesStatus: string[] = [...STATUS_CADASTRO_OPCOES]
  if (statusAtual && !opcoesStatus.includes(statusAtual)) opcoesStatus.push(statusAtual)

  return (
    <Modal open={open} onClose={onClose} title={emEdicao ? 'Editar loja' : 'Nova loja'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <FieldLabel htmlFor="loja-nome">Nome da loja</FieldLabel>
          <input
            id="loja-nome"
            className={inputClass}
            placeholder="Ex: Loja Shopping Jardins"
            maxLength={200}
            {...register('nome')}
          />
          <FieldError message={errors.nome?.message} />
        </div>

        <div>
          <FieldLabel htmlFor="loja-grupo">Grupo de lojas</FieldLabel>
          {/* Campos desabilitados e registrados no RHF chegam como undefined no submit; em edição o
              valor fica no estado do formulário (reset) e o select é só exibição. */}
          {emEdicao ? (
            <select id="loja-grupo" className={selectClass} value={loja?.grupoId ?? ''} disabled>
              {grupos.map((grupo) => (
                <option key={grupo.id} value={grupo.id}>
                  {grupo.nome}
                </option>
              ))}
            </select>
          ) : (
            <select id="loja-grupo" className={selectClass} {...register('grupoId')}>
              <option value="" disabled>
                Selecione um grupo
              </option>
              {grupos.map((grupo) => (
                <option key={grupo.id} value={grupo.id}>
                  {grupo.nome}
                </option>
              ))}
            </select>
          )}
          <FieldError message={errors.grupoId?.message} />
          {gruposQuery.isError && (
            <ErroConsulta
              message={getErrorMessage(gruposQuery.error, 'Não foi possível carregar os grupos de lojas.')}
              onRetry={() => void gruposQuery.refetch()}
              retrying={gruposQuery.isFetching}
            />
          )}
          {semGrupos && (
            <p className="mt-1.5 text-xs text-amber-700">
              Cadastre um grupo primeiro.{' '}
              {can(PERMISSOES.lojasGerenciar) && (
                <Link to="/grupos-lojas" onClick={onClose} className="font-semibold underline">
                  Ir para Grupos de Lojas
                </Link>
              )}
            </p>
          )}
          {emEdicao && <p className="mt-1 text-xs text-slate-400">O grupo não pode ser alterado após o cadastro.</p>}
        </div>

        <div>
          <FieldLabel htmlFor="loja-cnpj">CNPJ (opcional)</FieldLabel>
          <Controller
            control={control}
            name="cnpj"
            render={({ field }) => (
              <input
                id="loja-cnpj"
                inputMode="numeric"
                className={inputClass}
                placeholder="00.000.000/0000-00"
                value={field.value ?? ''}
                onChange={(e) => field.onChange(formatCnpj(e.target.value))}
                onBlur={field.onBlur}
              />
            )}
          />
          <FieldError message={errors.cnpj?.message} />
        </div>

        <div>
          <FieldLabel htmlFor="loja-status">Status</FieldLabel>
          <select id="loja-status" className={selectClass} {...register('status')}>
            {opcoesStatus.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <FieldError message={errors.status?.message} />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancelar
          </button>
          <button type="submit" disabled={isSubmitting || semGrupos} className={btnPrimary}>
            {isSubmitting ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
