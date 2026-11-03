import { somenteDigitos } from '@/lib/cpf'
import type { Cliente } from '../types'

// MOCK: o SQUAD-29-BACK tem o CRUD de Cliente na branch `feat/b04-crud-cliente` (ainda não
// mergeada em developer). O endpoint real é `POST /clientes` (ClientesController.
// CriarOuSincronizar): cria o cliente se o CPF (11 dígitos) não existir, ou sincroniza o nome se
// já existir — mas sempre exige nome e cpf no corpo, não tem como só "consultar" passando
// apenas o CPF. Também existe `GET /clientes/{id}` (busca por id interno, guid), sem papel de
// autenticação ainda (`// TODO(merge): aplicar [Authorize]...` no controller real).
//
// Não existe endpoint de busca só por CPF. `buscarPorCpf` abaixo simula essa consulta pra
// viabilizar o fluxo "identificar, e só pedir nome se não existir" do F17. Ao integrar, decidir
// se isso vira um novo endpoint GET /clientes?cpf=... ou se o fluxo passa a sempre enviar nome
// junto (sem a etapa de "tentar sem nome primeiro").
const AGORA = new Date().toISOString()

let clientes: Cliente[] = [
  { id: 'cliente-1', nome: 'João Silva', cpf: '11144477735', criado_em: AGORA, atualizado_em: AGORA },
  { id: 'cliente-2', nome: 'Ana Oliveira', cpf: '22255588846', criado_em: AGORA, atualizado_em: AGORA },
  { id: 'cliente-3', nome: 'Carla Souza', cpf: '33366699957', criado_em: AGORA, atualizado_em: AGORA },
  { id: 'cliente-4', nome: 'Marcos Pereira', cpf: '44477711107', criado_em: AGORA, atualizado_em: AGORA },
]

function aguardar(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function gerarId() {
  return `cliente-${Math.random().toString(36).slice(2, 10)}`
}

export async function buscarClientePorCpf(cpf: string): Promise<Cliente | null> {
  await aguardar()
  const digitos = somenteDigitos(cpf)
  return clientes.find((c) => c.cpf === digitos) ?? null
}

/** Espelha `GET /clientes/{id}`. Retorna `null` quando o cliente não existe. */
export async function obterClientePorId(id: string): Promise<Cliente | null> {
  await aguardar()
  return clientes.find((c) => c.id === id) ?? null
}

export interface ResultadoCriarOuSincronizar {
  cliente: Cliente
  /** Igual ao `Criado` do retorno real (`(ClienteResponse, bool)`): 201 quando `true`, 200 quando `false`. */
  criado: boolean
}

/** Espelha `POST /clientes` (criar-ou-sincronizar): cria se o CPF ainda não existir. */
export async function criarOuSincronizarCliente(
  cpf: string,
  nome: string
): Promise<ResultadoCriarOuSincronizar> {
  await aguardar()
  const digitos = somenteDigitos(cpf)
  const existente = clientes.find((c) => c.cpf === digitos)
  const agora = new Date().toISOString()

  if (existente) {
    const sincronizado: Cliente = { ...existente, nome, atualizado_em: agora }
    clientes = clientes.map((c) => (c.id === existente.id ? sincronizado : c))
    return { cliente: sincronizado, criado: false }
  }

  const novo: Cliente = { id: gerarId(), nome, cpf: digitos, criado_em: agora, atualizado_em: agora }
  clientes = [...clientes, novo]
  return { cliente: novo, criado: true }
}
