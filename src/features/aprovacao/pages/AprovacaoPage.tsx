import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock3, FileCheck2 } from 'lucide-react'
import { useAppContext } from '@/context/AppContext'

export default function AprovacaoPage() {
  const { solicitacoes } = useAppContext()

  return (
    <div className="min-h-full px-6 py-8 md:px-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Fila de aprovação</h1>
          <p className="mt-1 text-sm text-slate-500">Revise as campanhas enviadas antes de aprová-las ou rejeitá-las.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700">
          <Clock3 size={16} /> {solicitacoes.length} pendentes
        </span>
      </div>

      <div className="space-y-3">
        {solicitacoes.map((solicitacao) => (
          <article key={solicitacao.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <FileCheck2 size={19} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-800">{solicitacao.nome}</h2>
                <p className="mt-1 text-sm text-slate-500">Benefício: {solicitacao.beneficio}</p>
                <p className="mt-1 text-xs text-slate-400">Enviada por {solicitacao.solicitante} em {solicitacao.enviadaEm}</p>
              </div>
            </div>
            <Link to={`/aprovacao/${solicitacao.id}`} className="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 sm:self-center">
              Analisar solicitação <ArrowUpRight size={16} />
            </Link>
          </article>
        ))}
      </div>
      <p className="mt-5 text-xs text-slate-400">Dados demonstrativos para visualização. As decisões ainda não são gravadas no backend.</p>
    </div>
  )
}
