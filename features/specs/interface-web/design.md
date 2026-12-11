# Design — interface-web

## 1. Resumo técnico e trade-offs

A feature entrega uma SPA em React, TypeScript e Vite que consome a API Express. O frontend possui rotas reais para login, cadastro e tarefas, com autenticação Bearer em memória.

A SPA simplifica o desenvolvimento e permite integrar os fluxos em uma única aplicação. O trade-off é perder a sessão ao recarregar, porque o token não é armazenado em `localStorage`.

## 2. Componentes criados ou modificados

### Aplicação

- `frontend/src/App.tsx` — rotas, proteção de área conectada e layout.
- `frontend/src/pages/Login.tsx` — tela de login.
- `frontend/src/pages/Register.tsx` — tela de cadastro.
- `frontend/src/pages/Tasks.tsx` — tela principal de tarefas.

### Componentes

- `frontend/src/components/TaskForm.tsx` — criação e edição.
- `frontend/src/components/TaskList.tsx` — lista e estado vazio.
- `frontend/src/components/TaskItem.tsx` — tarefa, conclusão e ações.
- `frontend/src/components/TaskFilters.tsx` — Todas, Pendentes e Concluídas.
- `frontend/src/components/ConfirmDialog.tsx` — confirmação de exclusão.
- `frontend/src/components/FeedbackAlert.tsx` — mensagens de erro e sucesso.

### Autenticação e API

- `frontend/src/auth/AuthContext.tsx` — token em memória e ações de autenticação.
- `frontend/src/services/api.ts` — URL base, chamadas HTTP, Bearer e tratamento de erros.

### Estilos

- `frontend/src/styles/tokens.css` — tokens visuais.
- `frontend/src/styles/base.css` — reset e estilos globais.
- `frontend/src/styles/components.css` — componentes e estados.

### Testes

- `frontend/test/app.integration.test.tsx` — fluxo integrado pela interface.

O projeto usa a stack e identidade registradas em `docs/architecture/architecture.md`.

## 3. Modelo de dados

O frontend trabalha com o modelo retornado pela API:

- `id`
- `title`
- `description`
- `completed`
- `createdAt`
- `updatedAt`

O token é mantido somente em memória no `AuthContext`.

## 4. Contrato de interface

O frontend consume os contratos definidos pelas features `cadastro-login-logout`, `crud-tarefas` e `filtros-tarefas`:

- `POST /auth/register`
- `POST /auth/login`
- `POST /tasks`
- `GET /tasks`
- `GET /tasks/:id`
- `PUT /tasks/:id`
- `DELETE /tasks/:id`

Todas as requisições protegidas enviam:

```http
Authorization: Bearer <token>
```

Erros da API seguem `{"error":"mensagem"}`.

## 5. Telas e estados

### Login

- Caminho: `frontend/src/pages/Login.tsx`.
- Chegada: tela inicial ou logout.
- Elementos: e-mail, senha, botão Entrar e link para cadastro.
- Estados: carregando, validação, credenciais inválidas e sucesso.

### Cadastro

- Caminho: `frontend/src/pages/Register.tsx`.
- Chegada: link para criar conta.
- Elementos: nome, e-mail, senha, botão Criar conta e link para login.
- Estados: carregando, validação, e-mail duplicado, erro da API e sucesso.

### Tarefas

- Caminho: `frontend/src/pages/Tasks.tsx`.
- Chegada: cadastro ou login válido.
- Elementos: cabeçalho, usuário, Sair, formulário, filtros e lista.
- Estados: carregando, vazio, erro, sucesso e requisição em andamento.

### Formulário de tarefa

- Caminho: `frontend/src/components/TaskForm.tsx`.
- Elementos: título, descrição, botão de criação ou salvamento.
- Estados: validação, carregando, erro e sucesso.

### Lista e item

- Caminho: `frontend/src/components/TaskList.tsx` e `TaskItem.tsx`.
- Elementos: título, descrição, conclusão, editar e excluir.
- Estados: vazio, carregando, erro e tarefa concluída.

### Confirmação de exclusão

- Caminho: `frontend/src/components/ConfirmDialog.tsx`.
- Elementos: título da ação, consequência, Cancelar e Excluir.
- O foco começa em Cancelar; Esc e Cancelar preservam a tarefa.

Os estilos seguem `docs/guidelines/design/ui-design-system.md` e os tokens definidos em `architecture.md`.

## 6. Integração frontend ↔ backend

- `frontend/src/services/api.ts` centraliza URL, headers, status e mensagens.
- `VITE_API_URL` define a URL base e é documentada em `.env.example`.
- O backend permite a origem do frontend por variável de ambiente.
- O token recebido no login fica no `AuthContext` em memória.
- Requisições protegidas incluem `Authorization: Bearer <token>`.
- A interface não grava token em `localStorage`.
- Os erros do backend são convertidos em mensagens amigáveis.

## 7. Ordem de implementação

1. Criar a estrutura React, Vite e os estilos base.
2. Configurar o contexto de autenticação e o serviço HTTP.
3. Criar rotas de login, cadastro e área conectada.
4. Implementar login, cadastro e logout.
5. Criar a tela de tarefas e o formulário de criação.
6. Integrar listagem e consulta ao backend.
7. Implementar edição e conclusão.
8. Implementar exclusão com confirmação.
9. Implementar filtros Todas, Pendentes e Concluídas.
10. Resolver estados de carregamento, vazio, erro e sucesso.
11. Testar o fluxo integrado pela interface e verificar CORS.
12. Executar build, type-check e revisão da interface.

## 8. Testes

### Componentes

- Validação de login, cadastro e tarefa.
- Estados de carregamento, erro, vazio e sucesso.
- Filtros Todas, Pendentes e Concluídas.
- Confirmação e cancelamento de exclusão.

### Fluxo integrado

- Cadastro → área conectada.
- Logout → login válido → área conectada.
- Criar → listar → editar → concluir → filtrar → excluir.
- Login inválido e título vazio mostram mensagens.
- Cancelar exclusão mantém a tarefa.
- Uma requisição real do frontend ao backend funciona sem erro de CORS.

### Responsividade e acessibilidade

- Revisar 390px, 768px e 1440px.
- Confirmar navegação por teclado, foco visível e rótulos associados.
- Confirmar contraste e ausência de rolagem horizontal em 320px.

## 9. Riscos e mitigações

- **Sessão perdida ao recarregar:** aceitar o trade-off do Bearer em memória ou mudar o contrato.
- **CORS bloqueado:** configurar origem por variável e testar uma requisição real.
- **Estado visual divergente da API:** atualizar o estado somente após sucesso da API.
- **Envio duplicado:** desabilitar ações durante requisições.
- **Exclusão acidental:** exigir confirmação com foco inicial em Cancelar.
- **Mensagens inconsistentes:** centralizar o tratamento no serviço HTTP.

## 10. Diagrama

```mermaid
sequenceDiagram
    actor U as Usuário
    participant F as Frontend
    participant A as API Express

    U->>F: Abre login
    U->>F: Informa credenciais
    F->>A: POST /auth/login
    A-->>F: 200 {token}
    F-->>U: Área conectada

    U->>F: Cria ou edita tarefa
    F->>A: POST/PUT /tasks + Bearer token
    A-->>F: 201/200 tarefa
    F-->>U: Lista atualizada

    U->>F: Escolhe filtro
    F->>A: GET /tasks?completed=true|false
    A-->>F: Lista filtrada
    F-->>U: Lista correspondente

    U->>F: Escolhe excluir
    F-->>U: Pede confirmação
    U->>F: Confirma
    F->>A: DELETE /tasks/:id + Bearer token
    A-->>F: 204
    F-->>U: Remove tarefa da lista
```
