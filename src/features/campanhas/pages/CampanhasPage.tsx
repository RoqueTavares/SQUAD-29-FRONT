import { useNavigate } from 'react-router-dom'
import { CampanhasDashboardPage } from '../components/CampaignDashboard'

export default function CampanhasPage() {
  const navigate = useNavigate()
  return <CampanhasDashboardPage onNovaCampanha={() => navigate('/campanhas/nova')} />
}
