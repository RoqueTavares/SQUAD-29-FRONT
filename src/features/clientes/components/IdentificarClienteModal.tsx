import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { IdCard, Search, UserPlus, X } from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { FieldError, FieldLabel, inputClass } from '@/components/common/form'
import { useToast } from '@/components/common/ToastProvider'
import { getErrorMessage } from '@/lib/api-error'
import { formatarCpf } from '@/lib/cpf'
import { cn } from '@/lib/utils'
import { useClienteIdentificado } from '@/context/ClienteIdentificadoContext'
import { useBuscarClientePorCpf, useCriarOuSincronizarCliente } from '../hooks/useClientes'
import {
  cadastroClienteSchema,
  identificarClienteSchema,
  type CadastroClienteFormValues,
  type IdentificarClienteFormValues,
} from '../types'

type Aba = 'buscar' | 'cadastrar'

const ABAS: Array<{ valor: Aba; rotulo: string }> = [
  { valor: 'buscar', rotulo: 'Buscar' },
  { valor: 'cadastrar', rotulo: 'Cadastrar' },
]

export function IdentificarClienteModal() {
  const { cliente, identificar, limpar, modalAberto, fecharModal } = useClienteIdentificado()
  const { showToast } = useToast()
  const buscarPorCpf = useBuscarClientePorCpf()
  const criarOuSincronizar = useCriarOuSincronizarCliente()
  const [aba, setAba] = useState<Aba>('buscar')
  const [naoEncontrado, setNaoEncontrado] = useState(false)

  const {
    handleSubmit: handleSubmitBusca,
    formState: { errors: errosBusca, isSubmitting: buscando },
    watch: watchBusca,
    setValue: setValueBusca,
    reset: resetBusca,
  } = useForm<IdentificarClienteFormValues>({
    resolver: zodResolver(identificarClienteSchema),
    defaultValues: { cpf: '' },
  })

  const {
    register: registerCadastro,
    handleSubmit: handleSubmitCadastro,
    formState: { errors: errosCadastro, isSubmitting: cadastrando },
    watch: watchCadastro,
    setValue: setValueCadastro,
    reset: resetCadastro,
  } = useForm<CadastroClienteFormValues>({
    resolver: zodResolver(cadastroClienteSchema),
    defaultValues: { cpf: '', nome: '' },
  })

  const fechar = () => {
    fecharModal()
    setAba('buscar')
    setNaoEncontrado(false)
    resetBusca({ cpf: '' })
    resetCadastro({ cpf: '', nome: '' })
  }

  const buscar = async (dados: IdentificarClienteFormValues) => {
    setNaoEncontrado(false)
    try {
      const encontrado = await buscarPorCpf.mutateAsync(dados.cpf)
      if (encontrado) {
        identificar(encontrado)
        showToast(`Cliente identificado: ${encontrado.nome}.`)
        fechar()
      } else {
        setNaoEncontrado(true)
      }
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  const irParaCadastro = () => {
    setValueCadastro('cpf', watchBusca('cpf'))
    setAba('cadastrar')
  }

  const cadastrar = async (dados: CadastroClienteFormValues) => {
    try {
      const { cliente: resultado, criado } = await criarOuSincronizar.mutateAsync({
        cpf: dados.cpf,
        nome: dados.nome,
      })
      identificar(resultado)
      showToast(
        criado
          ? `Cliente cadastrado e identificado: ${resultado.nome}.`
          : `Cliente já existia com esse CPF — dados atualizados e identificado: ${resultado.nome}.`
      )
      fechar()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  return (
    <Modal open={modalAberto} onClose={fechar} title="Identificar cliente">
      <div className="space-y-4">
        {cliente && (
          <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
            <IdCard className="h-4 w-4 flex-shrink-0 text-green-700" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-green-700">Cliente identificado</p>
              <p className="truncate text-sm font-semibold text-green-900">
                {cliente.nome} — {formatarCpf(cliente.cpf)}
              </p>
            </div>
            <button
              type="button"
              onClick={limpar}
              aria-label="Remover cliente identificado"
              className="flex-shrink-0 rounded p-1 text-green-600 hover:bg-green-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-1 border-b border-slate-200">
          {ABAS.map(({ valor, rotulo }) => (
            <button
              key={valor}
              type="button"
              onClick={() => setAba(valor)}
              className={cn(
                '-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors',
                aba === valor
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-400 hover:text-slate-900'
              )}
            >
              {rotulo}
            </button>
          ))}
        </div>

        {aba === 'buscar' ? (
          <div className="space-y-4">
            <form onSubmit={handleSubmitBusca(buscar)} noValidate className="space-y-4">
              <div>
                <FieldLabel>CPF do cliente</FieldLabel>
                <input
                  className={inputClass}
                  placeholder="000.000.000-00"
                  inputMode="numeric"
                  value={formatarCpf(watchBusca('cpf'))}
                  onChange={(e) => {
                    setValueBusca('cpf', e.target.value)
                    setNaoEncontrado(false)
                  }}
                />
                <FieldError message={errosBusca.cpf?.message} />
              </div>
              <button
                type="submit"
                disabled={buscando}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 disabled:opacity-60"
              >
                <Search size={15} />
                {buscando ? 'Buscando…' : 'Buscar cliente'}
              </button>
            </form>

            {naoEncontrado && (
              <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm text-amber-800">Nenhum cliente encontrado com esse CPF.</p>
                <button
                  type="button"
                  onClick={irParaCadastro}
                  className="text-sm font-semibold text-amber-800 underline hover:text-amber-900"
                >
                  Ir para cadastro rápido
                </button>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmitCadastro(cadastrar)} noValidate className="space-y-4">
            <div>
              <FieldLabel>CPF do cliente</FieldLabel>
              <input
                className={inputClass}
                placeholder="000.000.000-00"
                inputMode="numeric"
                value={formatarCpf(watchCadastro('cpf'))}
                onChange={(e) => setValueCadastro('cpf', e.target.value)}
              />
              <FieldError message={errosCadastro.cpf?.message} />
            </div>
            <div>
              <FieldLabel>Nome do cliente</FieldLabel>
              <input className={inputClass} placeholder="Nome completo" {...registerCadastro('nome')} />
              <FieldError message={errosCadastro.nome?.message} />
            </div>
            <button
              type="submit"
              disabled={cadastrando}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 disabled:opacity-60"
            >
              <UserPlus size={15} />
              {cadastrando ? 'Cadastrando…' : 'Cadastrar e identificar'}
            </button>
          </form>
        )}
      </div>
    </Modal>
  )
}
