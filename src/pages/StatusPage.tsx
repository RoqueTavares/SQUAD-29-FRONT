import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { RefreshCw, Ticket } from 'lucide-react'
import { useAuthContext } from '@/context/AuthContext'
import { papelDe, rotaInicial } from '@/features/auth/perfis'
import { isServiceUnavailableError } from '@/lib/api-error'

interface StatusPageProps {
  codigo: string
  titulo: string
  descricao: string
}

function StatusPage({ codigo, titulo, descricao }: StatusPageProps) {
  const { usuario } = useAuthContext()
  const destino = usuario ? rotaInicial(papelDe(usuario)) : '/login'

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#CBE1FF] px-6 text-center">
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#CBE1FF]">
        <Ticket className="h-7 w-7 text-[#2563EB]" />
      </div>
      <p className="text-sm font-semibold text-[#2563EB]">{codigo}</p>
      <h1 className="mt-2 text-2xl font-bold text-[#0F172A]">{titulo}</h1>
      <p className="mt-2 max-w-md text-sm text-[#94A3B8]">{descricao}</p>
      <Link
        to={destino}
        className="mt-8 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
      >
        {usuario ? 'Voltar ao início' : 'Ir para o login'}
      </Link>
    </div>
  )
}

export function NaoEncontradoPage() {
  return (
    <StatusPage
      codigo="404"
      titulo="Página não encontrada"
      descricao="O endereço acessado não existe ou foi removido."
    />
  )
}

export function AcessoNegadoPage() {
  return (
    <StatusPage
      codigo="403"
      titulo="Acesso negado"
      descricao="Seu perfil não tem permissão para acessar esta página."
    />
  )
}

export function IndisponibilidadePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#CBE1FF] px-6 text-center">
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#CBE1FF]">
        <Ticket className="h-7 w-7 text-[#2563EB]" />
      </div>
      <h1 className="text-2xl font-bold text-[#0F172A]">Serviço temporariamente indisponível</h1>
      <p className="mt-2 max-w-md text-sm text-[#94A3B8]">
        Não foi possível concluir sua solicitação. Tente novamente em instantes.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
      >
        <RefreshCw className="h-4 w-4" />
        Tentar de novo
      </button>
    </div>
  )
}

export function ErroRotaPage() {
  const erro = useRouteError()

  if (isRouteErrorResponse(erro) && erro.status === 404) {
    return <NaoEncontradoPage />
  }

  if (isServiceUnavailableError(erro)) {
    return <IndisponibilidadePage />
  }

  return (
    <StatusPage
      codigo="Erro"
      titulo="Algo deu errado"
      descricao="Ocorreu um erro inesperado ao carregar esta página. Tente novamente."
    />
  )
}
