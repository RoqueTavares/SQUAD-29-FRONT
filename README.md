# RSIV — Frontend

Interface web do sistema de gestão de campanhas e vouchers, construída com React + TypeScript.

Este repositório é só o **front-end**. A API fica em [SQUAD-29-BACK](https://github.com/RoqueTavares/SQUAD-29-BACK), cujo README traz o guia de implantação completo (banco, variáveis de ambiente, dados de demonstração e testes).

## Pré-requisitos

- Node.js 20 ou superior e npm
- Back-end rodando em `http://localhost:5000` (veja o README do `SQUAD-29-BACK`)

## Instalação e execução

```bash
# Entre na pasta do projeto
cd SQUAD-29-FRONT

# Crie o arquivo de ambiente
cp .env.example .env          # no PowerShell: Copy-Item .env.example .env

# Instale as dependências e rode
npm install
npm run dev
```

O sistema abre em `http://localhost:5173`.

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5000` | URL base da API .NET. |

O `.env` não é versionado. Depois de alterar uma variável, reinicie o `npm run dev`.

Este projeto **não usa serviços de inteligência artificial**: não há chaves de IA para configurar.

### Integração com o back-end

- **CORS:** a API precisa liberar a origem do front. No `.env` do back, defina `FRONT_ORIGEM=http://localhost:5173` (sem barra no final).
- **Sessão:** o login grava cookies HttpOnly (a requisição usa `withCredentials`). O token de acesso dura 15 minutos; quando uma requisição recebe 401, o front chama `POST /api/v1/auth/refresh` uma única vez (mesmo com várias requisições simultâneas) e repete a original. Se a renovação falhar, a sessão é encerrada e o usuário volta ao login.
- **Cookies `Secure`:** só funcionam em HTTPS ou em `localhost`.
- **Formato da API:** JSON em `camelCase`, enums como texto e erros como `{ "erros": [ { "campo", "codigo", "mensagem" } ] }`.

## Acesso de demonstração

O administrador é o definido em `SEED_ADMIN_EMAIL` / `SEED_ADMIN_SENHA` no `.env` do back. Com `SEED_DADOS_DEMONSTRACAO=true`, existem os vouchers `DEMO-DESC10`, `DEMO-USADO` e `DEMO-EXPIRADO` e o cliente de CPF `529.982.247-25`.

Perfis: **Administrador**, **Gestor**, **Personalizado** e **Cliente**. O menu e as telas mudam conforme as permissões do perfil. Para criar um Gestor, entre como administrador e use **Usuários**.

## Telas principais

| Menu | O que faz |
|---|---|
| Painel | Indicadores de campanhas e desempenho de vouchers por período. |
| Campanhas | Lista, criação (em etapas), edição, inativar/reativar e detalhes. O término não pode ser anterior a hoje; o desconto pode ter valor máximo em R$. |
| Fila de Aprovação | Solicitações de publicação para o gestor aprovar ou rejeitar. |
| Vouchers | Consulta por código, com histórico de status. |
| Nova Venda | Registro de transação com validação do voucher. |
| Histórico de operações | Log de operações com o nome do responsável (somente Administrador). |
| Grupos de Lojas, Lojas, Canais | Cadastros. |
| Usuários | Usuários e perfis de acesso. |
| Meus Vouchers | Portal do cliente. |

Rotas de campanha: `/campanhas`, `/campanhas/nova`, `/campanhas/:id`, `/campanhas/:id/desempenho`; aprovação: `/aprovacao`, `/aprovacao/:id`; histórico: `/historico-operacoes`.

### Desempenho da campanha

Em **Detalhes da campanha → Desempenho** o front consulta `GET /api/v1/campanhas/{id}/desempenho` e mostra vouchers gerados, utilizados, expirados, clientes contemplados e a taxa de utilização (utilizados ÷ gerados × 100; zero quando não há vouchers). Se a API falhar, a tela mostra o erro e permite tentar de novo; ela não inventa números. O painel usa `GET /api/v1/campanhas/desempenho-resumo`.

### Histórico de operações

A rota `/historico-operacoes` é protegida por perfil. A tela lista as operações da mais recente para a mais antiga, com filtros por entidade, tipo e período, consultando `GET /api/v1/logs`, que devolve o nome do responsável (`usuarioNome`).

## Outros comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (HMR). |
| `npm run build` | Compila TypeScript e gera o bundle em `dist/`. |
| `npm run preview` | Serve o bundle de `dist/` localmente. |
| `npm run lint` | Roda o ESLint em todos os `.ts` / `.tsx`. |

## Solução de problemas

| Sintoma | Causa provável e solução |
|---|---|
| Erro de CORS no console do navegador | `FRONT_ORIGEM` no `.env` do back diferente de `http://localhost:5173`. Ajuste e rode `docker compose up -d --force-recreate api`. |
| Login retorna erro de conexão | A API não está de pé ou `VITE_API_BASE_URL` está errada. Teste `http://localhost:5000/openapi/v1.json`. |
| Login funciona mas a sessão cai | Acesse por `localhost` ou HTTPS (cookies `Secure`). |
| Credenciais inválidas | Use o e-mail e a senha definidos no `.env` do back. O admin só é criado com a tabela `Usuario` vazia. |
| Alterei o `.env` e nada mudou | Reinicie o `npm run dev`. |

## Estrutura de pastas

```
src/
├── components/
│   ├── common/      # Componentes compartilhados (Card, Modal, formulários etc.)
│   └── layout/      # Sidebar e layout principal
├── features/        # Módulos por domínio (campanhas, aprovacao, vouchers, vendas, usuarios, lojas, canais...)
├── hooks/           # Hooks compartilhados
├── lib/
│   ├── api.ts       # Instância Axios (cookies, renovação da sessão e tratamento de 401)
│   └── utils.ts     # Formatação e utilitários
├── pages/           # Páginas de nível raiz (Painel)
├── router/          # Rotas e proteção por perfil (React Router v6)
└── types/           # Tipos globais
```

Cada feature segue o padrão:

```
features/<nome>/
├── components/   # Componentes específicos
├── hooks/        # Hooks de dados (TanStack Query)
├── pages/        # Páginas
├── services/     # Chamadas à API
└── types.ts      # Tipos TypeScript
```

## Stack

| Camada | Biblioteca |
|---|---|
| Bundler | Vite |
| Framework | React 18 + TypeScript |
| Roteamento | React Router v6 |
| Server state | TanStack Query v5 |
| Formulários | React Hook Form + Zod |
| HTTP | Axios |
| UI / estilos | Tailwind CSS |
| Linting | ESLint + Prettier |
