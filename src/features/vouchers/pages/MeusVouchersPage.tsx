// Página inicial do Portal do Cliente. A listagem de vouchers (abas Todos/Disponíveis/Utilizados/
// Expirados e cards do Figma) fica para a tarefa da tela; aqui só existe o ponto de entrada da rota.
export default function MeusVouchersPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0F172A]">Meus Vouchers</h1>
      <p className="mt-1 text-sm text-[#64748B]">Gerencie e utilize seus vouchers disponíveis.</p>
    </div>
  )
}
