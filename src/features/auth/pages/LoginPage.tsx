import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Ticket, BarChart3, Users, ShieldCheck } from 'lucide-react'
import { useAuthContext } from '@/context/AuthContext'
import { getErrorMessage } from '@/lib/api-error'
import ThemeToggle from '@/components/common/ThemeToggle'
import { loginSchema, type LoginFormValues } from '../types'

const BENEFICIOS = [
  {
    icon: BarChart3,
    titulo: 'Campanhas Eficientes',
    descricao: 'Crie e gerencie campanhas com flexibilidade e controle.',
  },
  {
    icon: Users,
    titulo: 'Processo de Aprovação',
    descricao: 'Mais segurança com fluxo de revisão e aprovação.',
  },
  {
    icon: ShieldCheck,
    titulo: 'Resultados Reais',
    descricao: 'Acompanhe o desempenho e gere mais valor para o negócio.',
  },
]

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuthContext()
  const [erro, setErro] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (dados: LoginFormValues) => {
    setErro(null)
    try {
      await login(dados)
      navigate('/', { replace: true })
    } catch (error) {
      setErro(getErrorMessage(error, 'E-mail ou senha inválidos.'))
    }
  }

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-1/2 flex-col justify-center overflow-hidden bg-[#2563EB] px-16 text-white lg:flex">
        <div className="pointer-events-none absolute -left-16 -top-16 h-72 w-72 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-white/10" />

        <div className="relative z-10 max-w-md">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Ticket className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-none">RSIV</h1>
              <p className="text-xs text-blue-100">Campanhas e Vouchers</p>
            </div>
          </div>

          <h2 className="text-4xl font-bold leading-tight">Mais valor para cada campanha</h2>
          <p className="mt-4 text-blue-100">
            Gerencie campanhas de vouchers de forma simples, segura e eficiente. Acompanhe
            aprovações e impulsione resultados para o seu negócio.
          </p>

          <div className="mt-10 space-y-5">
            {BENEFICIOS.map(({ icon: Icon, titulo, descricao }) => (
              <div key={titulo} className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{titulo}</p>
                  <p className="text-xs text-blue-100">{descricao}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative flex w-full flex-1 items-center justify-center bg-[#CBE1FF] px-6 py-12">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#CBE1FF]">
              <Ticket className="h-7 w-7 text-[#2563EB]" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Bem-vindo de volta!</h2>
            <p className="mt-1 text-sm text-slate-400">Faça login para acessar sua conta.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-900">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="seu@email.com"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                {...register('email')}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="senha" className="block text-sm font-medium text-slate-900">
                  Senha
                </label>
                <button
                  type="button"
                  onClick={() => setErro('Recuperação de senha ainda não disponível.')}
                  className="text-xs font-medium text-blue-600 hover:underline"
                >
                  Esqueci a senha
                </button>
              </div>
              <input
                id="senha"
                type="password"
                autoComplete="current-password"
                placeholder="digite aqui a sua senha"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                {...register('senha')}
              />
              {errors.senha && <p className="mt-1 text-xs text-red-600">{errors.senha.message}</p>}
            </div>

            {erro && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {erro}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {isSubmitting ? 'Entrando…' : 'Entrar'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-400">
            Ambiente de demonstração — qualquer senha com 6+ caracteres.
            <br />
            Administrador: bruna.costa@empresa.com · Gestor: rafael.almeida@empresa.com
          </p>
        </div>
      </div>
    </div>
  )
}
