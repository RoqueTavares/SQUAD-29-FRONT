import { useParams } from 'react-router-dom'

export default function DetalhesCampanhaPage() {
  const { id } = useParams<{ id: string }>()
  return (
    <div>
      <h2 className="text-2xl font-bold">Detalhes da Campanha</h2>
      <p className="mt-1 text-muted-foreground">ID: {id} — em desenvolvimento.</p>
    </div>
  )
}
