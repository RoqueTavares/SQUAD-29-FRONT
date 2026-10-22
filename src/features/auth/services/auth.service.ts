import type { Usuario } from '@/types'
import type { LoginFormValues, LoginResponse } from '../types'

// MOCK: backend ainda não expõe nenhum endpoint de autenticação (ver docs/CONTEXTO_SISTEMA.md
// do repositório SQUAD-29-BACK). Quando existir, trocar o corpo desta função por uma chamada
// `api.post<LoginResponse>('/auth/login', dados)`, mantendo a mesma assinatura.
//
// Dois perfis, conforme as personas documentadas (ANOTAÇÕES - RSIV.pdf) e o enum
// `PapelUsuario` de src/types/index.ts: admin (funcionário comum, solicita campanhas) e
// gestor (aprova/rejeita solicitações, além de fazer tudo que o admin faz).
const USUARIOS_MOCK: Usuario[] = [
  {
    id: '1',
    nome: 'Bruna Costa',
    email: 'bruna.costa@empresa.com',
    perfil: 'Analista de Marketing/Promoções',
    grupo_id: '1',
    papel: 'admin',
  },
  {
    id: '2',
    nome: 'Rafael Almeida',
    email: 'rafael.almeida@empresa.com',
    perfil: 'Gestor de Promoções',
    grupo_id: '1',
    papel: 'gestor',
  },
]

function aguardar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function login(dados: LoginFormValues): Promise<LoginResponse> {
  await aguardar(500)

  const emailDigitado = dados.email.trim().toLowerCase()
  const usuario = USUARIOS_MOCK.find((u) => u.email === emailDigitado)

  if (!usuario) {
    throw new Error('E-mail ou senha inválidos.')
  }

  return {
    token: `mock-token-${Date.now()}`,
    usuario,
  }
}
