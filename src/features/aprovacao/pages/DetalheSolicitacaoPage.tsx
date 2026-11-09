import { useParams } from 'react-router-dom'
import { ManagerReviewPage } from '../../campanhas/components/CampaignDashboard'

export default function DetalheSolicitacaoPage() {
  const { id } = useParams<{ id: string }>()
  // `key` reinicia a tela ao trocar de solicitação (senão a decisão da anterior ficaria na tela).
  return <ManagerReviewPage key={id} />
}
