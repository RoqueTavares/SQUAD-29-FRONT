import { Link } from 'react-router-dom'

export default function CampanhasPage() {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Campanhas</h2>
        <Link
          to="/campanhas/nova"
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90"
        >
          Nova campanha
        </Link>
      </div>
      <p className="text-muted-foreground">Lista de campanhas — em desenvolvimento.</p>
    </div>
  )
}
