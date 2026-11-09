import { useState } from 'react'
import { ShieldCheck, Users } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { PerfisTab } from '../components/PerfisTab'
import { UsuariosTab } from '../components/UsuariosTab'

type Aba = 'usuarios' | 'perfis'

const ABAS: { id: Aba; label: string; icon: typeof Users }[] = [
  { id: 'usuarios', label: 'Usuários', icon: Users },
  { id: 'perfis', label: 'Perfis de acesso', icon: ShieldCheck },
]

export default function UsuariosPage() {
  const [aba, setAba] = useState<Aba>('usuarios')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuários e Permissões"
        description="Cadastre usuários e defina exatamente o que cada perfil pode acessar."
      />

      <div role="tablist" aria-label="Seções" className="flex gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 sm:w-fit">
        {ABAS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={aba === id}
            onClick={() => setAba(id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all sm:flex-none ${
              aba === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon size={15} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {aba === 'usuarios' ? <UsuariosTab /> : <PerfisTab />}
    </div>
  )
}
