import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Card, InfoGrid } from '@/components/common/Card'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useAuthContext } from '@/context/AuthContext'
import { permissoesDe } from '@/features/auth/perfis'
import { iniciais } from '@/components/layout/navegacao'

const PAPEL_ROTULO = { admin: 'Administrador', gestor: 'Gestor', cliente: 'Cliente' } as const

// Perfil somente leitura: a API ainda não oferece edição dos próprios dados nem troca de senha
// pelo próprio usuário (a redefinição é feita por quem gerencia usuários).
export default function PerfilPage() {
  const navigate = useNavigate()
  const { usuario } = useAuthContext()

  if (!usuario) return null

  const permissoes = permissoesDe(usuario)
  const papel = usuario.papel ? PAPEL_ROTULO[usuario.papel] : usuario.perfil

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-3 inline-flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-800"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Voltar
        </button>
        <PageHeader title="Meu perfil" description="Seus dados de acesso ao sistema." />
      </div>

      <Card flush>
        <div className="flex items-center gap-4 border-b border-slate-100 px-6 py-5">
          <span
            aria-hidden="true"
            className="flex h-14 w-14 items-center justify-center rounded-full bg-[#155DFC] text-lg font-semibold text-white"
          >
            {iniciais(usuario.nome)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-slate-900">{usuario.nome}</p>
            <p className="truncate text-sm text-slate-500">{usuario.email}</p>
          </div>
        </div>
        <InfoGrid
          items={[
            { label: 'Perfil', value: papel },
            { label: 'Perfil de acesso', value: usuario.perfilAcesso ?? '—' },
            { label: 'Permissões', value: `${permissoes.length} concedida(s)` },
          ]}
        />
      </Card>

      <Card title="Permissões concedidas" subtitle="O que o seu perfil pode fazer no sistema.">
        {permissoes.length === 0 ? (
          <p className="text-sm text-slate-400">Nenhuma permissão específica.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {permissoes.map((p) => (
              <li key={p}>
                <StatusBadge tom="info">{p}</StatusBadge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
