import type { Usuario } from '@/types'
import type { LoginFormValues, LoginResponse } from '../types'

// MOCK: backend ainda não expõe nenhum endpoint de autenticação (ver docs/CONTEXTO_SISTEMA.md
// do repositório SQUAD-29-BACK). Quando existir, trocar o corpo desta função por uma chamada
// `api.post<LoginResponse>('/auth/login', dados)`, mantendo a mesma assinatura.
const USUARIO_MOCK: Usuario = {
  id: '1',
  nome: 'Bruna Costa',
  email: 'bruna.costa@empresa.com',
  perfil: 'Gerente Administrativa',
  grupo_id: '1',
}

function aguardar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function login(dados: LoginFormValues): Promise<LoginResponse> {
  await aguardar(500)

  if (dados.email.trim().toLowerCase() !== USUARIO_MOCK.email) {
    throw new Error('E-mail ou senha inválidos.')
  }

  return {
    token: `mock-token-${Date.now()}`,
    usuario: USUARIO_MOCK,
  }
}
