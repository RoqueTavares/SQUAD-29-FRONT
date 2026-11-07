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
| `/campanhas/:id/desempenho` | Indicadores consolidados de desempenho da campanha |
| `/aprovacao` | Solicitações de publicação pendentes |
| `/aprovacao/:id` | Revisar e aprovar/rejeitar solicitação |
| `/vouchers` | Consulta de vouchers |
| `/vouchers/:id` | Detalhes do voucher |
| `/vendas/nova` | Registrar compra e validar voucher |
| `/historico-operacoes` | Histórico de operações (somente Administrador) |

### Desempenho da campanha (US008)

No detalhe da campanha, abra **Desempenho** para consultar os indicadores durante a vigência ou
depois do encerramento. A tela consulta `GET /campanhas/{id}/desempenho` e espera o seguinte
contrato JSON:

```json
{
  "vouchers_gerados": 10,
  "vouchers_utilizados": 4,
  "vouchers_expirados": 2,
  "clientes_contemplados": 7
}
```

- **Gerados:** total de vouchers vinculados à campanha, inclusive cancelados.
- **Utilizados:** vouchers com status `Utilizado` ou `Resgatado`.
- **Expirados:** vouchers com status `Expirado`.
- **Clientes contemplados:** total informado pelo endpoint para a campanha consultada.
- **Taxa de utilização:** vouchers utilizados ÷ vouchers gerados × 100; zero quando não há vouchers.

O front valida o formato e a consistência dos indicadores, calcula a taxa de utilização e permite
buscar os dados novamente pelo botão **Atualizar**. O cache é separado pelo ID da campanha.

**Dependência de integração:** a branch principal do SQUAD-29-BACK consultada em 31/10/2026 ainda
não possui endpoint/controller de vouchers ou desempenho. Portanto, o front está ligado ao contrato
acima, mas a consulta real exige que o backend implemente `GET /campanhas/{id}/desempenho` com
contagens atualizadas, incluindo campanhas encerradas. Sem esse endpoint, a API retorna erro; a tela
não substitui a resposta por números fictícios.

### Histórico de operações

O item **Histórico de operações** aparece apenas para o perfil Administrador e a rota
`/historico-operacoes` também é protegida por perfil. A tela lista as operações da mais recente
para a mais antiga, com filtros por entidade, tipo de operação e período, além de paginação local
de 10 registros.

O front espera `GET /logs-operacoes` retornar um array JSON neste formato:

```json
[
  {
    "id": "op-123",
    "data_operacao": "2026-10-31T12:15:00Z",
    "operacao": "Campanha atualizada",
    "entidade": "Campanha",
    "entidade_id": "cmp-456",
    "responsavel": "Nome do administrador"
  }
]
```

**Dependência de integração:** o SQUAD-29-BACK contém a entidade `LogOperacao`, mas a branch
principal consultada em 31/10/2026 não possui endpoint/controller de consulta de logs. A listagem
real exige implementar `GET /logs-operacoes` com os campos acima, incluindo o nome do responsável.
Até lá, a tela apresenta o erro da API e oferece nova tentativa, sem criar registros fictícios.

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
