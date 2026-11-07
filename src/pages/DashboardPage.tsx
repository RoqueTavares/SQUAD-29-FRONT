import { TrendingUp, Ticket, Activity, Users } from 'lucide-react'
import { useAppContext } from '@/context/AppContext'
import { ScreenState } from '@/components/common/ScreenState'

export default function DashboardPage() {
  const { campanhas, vouchers, solicitacoes } = useAppContext()

  const campanhasAtivas = campanhas.filter(c => c.status === 'ativa').length
  const totalVouchers = campanhas.reduce((acc, c) => acc + c.vouchersTotal, 0)
  const vouchersUsados = campanhas.reduce((acc, c) => acc + c.vouchersUsados, 0)
  const velocidadeResgate = totalVouchers > 0 ? Math.round((vouchersUsados / totalVouchers) * 100) : 0

  const vouchersRecentes = vouchers.slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#0F172A]">Dashboard</h2>
        <p className="mt-1 text-[#94A3B8]">Gerencie campanhas de vouchers, configure regras de utilização e acompanhe o processo de aprovação.</p>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#94A3B8]">Campanhas Ativas</p>
              <p className="text-3xl font-bold text-[#0F172A] mt-2">{campanhasAtivas}</p>
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {campanhas.length} total
              </p>
            </div>
            <div className="h-12 w-12 bg-[#CBE1FF] rounded-full flex items-center justify-center">
              <Ticket className="h-6 w-6 text-[#2563EB]" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#94A3B8]">Vouchers Emitidos</p>
              <p className="text-3xl font-bold text-[#0F172A] mt-2">{totalVouchers.toLocaleString()}</p>
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {vouchersUsados.toLocaleString()} usados
              </p>
            </div>
            <div className="h-12 w-12 bg-[#CBE1FF] rounded-full flex items-center justify-center">
              <Activity className="h-6 w-6 text-[#2563EB]" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#94A3B8]">Velocidade de Resgate</p>
              <p className="text-3xl font-bold text-[#0F172A] mt-2">{velocidadeResgate}%</p>
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {vouchersUsados}/{totalVouchers}
              </p>
            </div>
            <div className="h-12 w-12 bg-[#CBE1FF] rounded-full flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-[#2563EB]" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#94A3B8]">Aprovações Pendentes</p>
              <p className="text-3xl font-bold text-[#0F172A] mt-2">{solicitacoes.length}</p>
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                Na fila
              </p>
            </div>
            <div className="h-12 w-12 bg-[#CBE1FF] rounded-full flex items-center justify-center">
              <Users className="h-6 w-6 text-[#2563EB]" />
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico de Vouchers por Campanha */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-[#0F172A] mb-4">Vouchers por Campanha</h3>
        {campanhas.length === 0 ? (
          <ScreenState type="empty" title="Nenhuma campanha para exibir" />
        ) : (
          <div className="flex h-64 items-end justify-between gap-2 px-1 sm:gap-4 sm:px-4">
            {campanhas.slice(0, 7).map((campanha, index) => {
              const maxValue = Math.max(...campanhas.map(c => c.vouchersTotal))
              const percentage = maxValue > 0 ? (campanha.vouchersTotal / maxValue) * 100 : 0
              return (
                <div key={index} className="flex h-full min-w-0 flex-1 flex-col items-center gap-2">
                  <div className="flex min-h-0 w-full flex-1 items-end">
                    <div
                      className="w-full rounded-t-md bg-[#2563EB] transition-all hover:bg-[#1D4ED8]"
                      style={{ height: `${percentage}%` }}
                      title={`${campanha.nome}: ${campanha.vouchersUsados}/${campanha.vouchersTotal}`}
                    />
                  </div>
                  <span className="w-full truncate text-center text-xs text-[#94A3B8]">
                    {campanha.nome.split(' ').slice(0, 2).join(' ')}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Lista de Vouchers Recentes */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-[#0F172A] mb-4">Vouchers Resgatados Recentemente</h3>
        {vouchersRecentes.length === 0 ? (
          <ScreenState type="empty" title="Ainda não há vouchers recentes" />
        ) : (
        <div className="space-y-4">
          {vouchersRecentes.map((voucher) => (
            <div key={voucher.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 bg-[#CBE1FF] rounded-full flex items-center justify-center">
                  <Ticket className="h-5 w-5 text-[#2563EB]" />
                </div>
                <div>
                  <p className="font-medium text-[#0F172A]">{voucher.codigo}</p>
                  <p className="text-sm text-[#94A3B8]">{voucher.usuario} - {voucher.campanha}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-[#94A3B8]">{voucher.data}</p>
                <span className="inline-block px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                  {voucher.status}
                </span>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  )
}
