import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Ticket } from 'lucide-react'
import { useAuthContext } from '@/context/AuthContext'
import { papelDe, rotaInicial } from '@/features/auth/perfis'

interface StatusPageProps {
  codigo: string
  titulo: string
  descricao: string
}

function StatusPage({ codigo, titulo, descricao }: StatusPageProps) {
  const { usuario } = useAuthContext()
  const destino = usuario ? rotaInicial(papelDe(usuario)) : '/login'

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-6 text-center">
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#CBE1FF]">
        <Ticket className="h-7 w-7 text-[#155DFC]" />
      </div>
      <p className="text-sm font-semibold text-[#155DFC]">{codigo}</p>
      <h1 className="mt-2 text-2xl font-bold text-[#0F172A]">{titulo}</h1>
      <p className="mt-2 max-w-md text-sm text-[#475569]">{descricao}</p>
      <Link
        to={destino}
        className="mt-8 rounded-lg bg-[#155DFC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F4BD8]"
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

export function ErroRotaPage() {
  const erro = useRouteError()

  if (isRouteErrorResponse(erro) && erro.status === 404) {
    return <NaoEncontradoPage />
  }

  return (
    <StatusPage
      codigo="Erro"
      titulo="Algo deu errado"
      descricao="Ocorreu um erro inesperado ao carregar esta página. Tente novamente."
    />
  )
}
