import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/common/Modal'
import { btnPrimary, btnSecondary, FieldError, FieldLabel, inputClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { useRedefinirSenha } from '../hooks'
import { novaSenhaSchema, type NovaSenhaValues, type UsuarioAdmin } from '../types'

interface RedefinirSenhaDialogProps {
  usuario: UsuarioAdmin | null
  onClose: () => void
}

export function RedefinirSenhaDialog({ usuario, onClose }: RedefinirSenhaDialogProps) {
  const { showToast } = useToast()
  const redefinir = useRedefinirSenha()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NovaSenhaValues>({ resolver: zodResolver(novaSenhaSchema), defaultValues: { novaSenha: '' } })

  useEffect(() => {
    if (usuario) reset({ novaSenha: '' })
  }, [usuario, reset])

  const onSubmit = async ({ novaSenha }: NovaSenhaValues) => {
    if (!usuario) return
    try {
      await redefinir.mutateAsync({ id: usuario.id, novaSenha })
      showToast('Senha redefinida. As sessões do usuário foram encerradas.')
      onClose()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  return (
    <Modal open={!!usuario} onClose={onClose} title="Redefinir senha">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <p className="text-sm text-slate-600">
          Defina uma nova senha para <strong>{usuario?.nome}</strong>. Todas as sessões abertas serão encerradas.
        </p>
        <div>
          <FieldLabel htmlFor="nova-senha">Nova senha</FieldLabel>
          <input
            id="nova-senha"
            type="password"
            autoComplete="new-password"
            className={inputClass}
            placeholder="Mínimo de 8 caracteres"
            maxLength={128}
            {...register('novaSenha')}
          />
          <FieldError message={errors.novaSenha?.message} />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancelar
          </button>
          <button type="submit" disabled={isSubmitting} className={btnPrimary}>
            {isSubmitting ? 'Salvando…' : 'Redefinir senha'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
