# RSIV — Frontend

Interface web do sistema de gestão de campanhas e vouchers, construída com React + TypeScript.

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) 20 ou superior
- Backend rodando (ver `SQUAD-29-BACKEND/`)

---

## Instalação

```bash
# Entre na pasta do projeto
cd SQUAD-29-FRONTEND

# Instale as dependências
npm install
```

---

## Variáveis de ambiente

Copie o arquivo de exemplo e ajuste se necessário:

```bash
cp .env.example .env
```

| Variável | Padrão | Descrição |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5000` | URL base da API .NET |

> Em desenvolvimento, o Vite já faz proxy de `/api` para `http://localhost:5000` automaticamente, então você não precisa alterar nada para rodar localmente.

---

## Rodando em desenvolvimento

```bash
npm run dev
```

Abre em **http://localhost:5173**. O proxy redireciona chamadas para `/api/*` ao backend na porta 5000.

Para que o backend aceite as requisições, ele precisa ter CORS liberado para `http://localhost:5173`.

---

## Outros comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor de desenvolvimento (HMR) |
| `npm run build` | Compila TypeScript e gera o bundle em `dist/` |
| `npm run preview` | Serve o bundle de `dist/` localmente |
| `npm run lint` | Roda o ESLint em todos os arquivos `.ts` / `.tsx` |

---

## Estrutura de pastas

```
src/
├── components/
│   ├── ui/          # Componentes base reutilizáveis (shadcn/ui)
│   └── layout/      # Sidebar, MainLayout
├── features/        # Módulos por domínio
│   ├── campanhas/   # Listagem, criação, edição e regras dinâmicas
│   ├── aprovacao/   # Fluxo de aprovação de campanhas
│   ├── vouchers/    # Consulta e histórico de vouchers
│   └── vendas/      # Registro de transação com validação de voucher
├── hooks/           # Hooks compartilhados
├── lib/
│   ├── api.ts       # Instância Axios configurada (auth JWT + tratamento de 401)
│   └── utils.ts     # cn(), formatDate(), formatCurrency()
├── pages/           # Páginas de nível raiz (Dashboard)
├── router/          # Definição das rotas (React Router v6)
└── types/           # Tipos globais compartilhados
```

Cada feature segue o padrão:

```
features/<nome>/
├── components/   # Componentes específicos da feature
├── hooks/        # Hooks de dados (TanStack Query)
├── pages/        # Páginas da feature
└── types.ts      # Tipos TypeScript da feature
```

---

## Rotas

| URL | Página |
|---|---|
| `/` | Dashboard |
| `/campanhas` | Lista de campanhas |
| `/campanhas/nova` | Criar nova campanha |
| `/campanhas/:id` | Detalhes / editar campanha |
| `/aprovacao` | Solicitações de publicação pendentes |
| `/aprovacao/:id` | Revisar e aprovar/rejeitar solicitação |
| `/vouchers` | Consulta de vouchers |
| `/vendas/nova` | Registrar compra e validar voucher |

---

## Stack

| Camada | Biblioteca |
|---|---|
| Bundler | Vite |
| Framework | React 18 + TypeScript |
| Roteamento | React Router v6 |
| Server state | TanStack Query v5 |
| Formulários | React Hook Form + Zod |
| HTTP | Axios |
| UI / estilos | Tailwind CSS + shadcn/ui |
| Linting | ESLint + Prettier |
