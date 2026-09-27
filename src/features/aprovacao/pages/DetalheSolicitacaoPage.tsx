import { useParams } from 'react-router-dom'

export default function DetalheSolicitacaoPage() {
  const { id } = useParams<{ id: string }>()
  return (
    <div>
      <h2 className="text-2xl font-bold">Solicitacao de Publicacao</h2>
      <p className="mt-1 text-muted-foreground">ID: {id} — em desenvolvimento.</p>
    </div>
  )
}
