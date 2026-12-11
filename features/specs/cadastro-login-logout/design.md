# Design — cadastro-login-logout

## 1. Resumo técnico e trade-offs

A feature implementa cadastro, login, logout e autenticação Bearer para a API REST. O backend usa Node.js com Express, SQLite e JWT. O frontend usa React, TypeScript e Vite.

O SQLite em arquivo oferece persistência simples após reinício, sem configurar um servidor externo. O trade-off é ser adequado ao escopo desta aplicação, mas não a alta concorrência distribuída.

O token JWT é mantido em memória no frontend, não em `localStorage`. Isso reduz exposição, mas a sessão termina ao recarregar a página. O contrato do PRD exige `Authorization: Bearer <token>`; por isso, a autenticação segue esse contrato, embora a regra geral do `rules.md` prefira cookie HttpOnly.

## 2. Componentes criados ou modificados

### Backend

- `backend/package.json` — dependências, scripts e comandos de teste.
- `backend/src/server.js` — entrada do servidor e leitura de `PORT`.
- `backend/src/app.js` — configuração do Express, JSON, CORS e rotas.
- `backend/src/routes/auth.js` — rotas de cadastro e login.
- `backend/src/middleware/auth.js` — validação de `Authorization: Bearer <token>`.
- `backend/src/services/authService.js` — validação, hash, criação de usuário e emissão do token.
- `backend/src/data/database.js` — abertura do SQLite e criação da tabela de usuários.

### Frontend

- `frontend/index.html` — entrypoint HTML.
- `frontend/src/main.tsx` — montagem da aplicação.
- `frontend/src/App.tsx` — rotas de login, cadastro e área conectada.
- `frontend/src/pages/Login.tsx` — tela de login.
- `frontend/src/pages/Register.tsx` — tela de cadastro.
- `frontend/src/auth/AuthContext.tsx` — token em memória, login, cadastro e logout.
- `frontend/src/services/api.ts` — chamadas HTTP centralizadas e tratamento de erros.
- `frontend/src/styles/tokens.css` — tokens visuais.
- `frontend/src/styles/base.css` — estilos base.
- `frontend/src/styles/components.css` — componentes e estados.

### Projeto e arquitetura

- `package.json` — comando `npm start` para iniciar a aplicação.
- `docs/architecture/architecture.md` — stack, estrutura e identidade visual.
- `features/specs/cadastro-login-logout/spec.md` — comportamento verificável.
- `features/specs/cadastro-login-logout/design.md` — este documento.

## 3. Modelo de dados

Tabela `users`:

- `id` — identificador único.
- `name` — nome obrigatório.
- `email` — e-mail obrigatório e único.
- `password_hash` — hash da senha, nunca texto puro.
- `created_at` — data de criação.

O banco fica em arquivo SQLite e é criado automaticamente quando o backend inicia.

## 4. Contrato de interface

### POST /auth/register

Request:

```json
{"name":"Maria","email":"maria@example.com","password":"senha123"}
```

Resposta 201:

```json
{"id":"...","name":"Maria","email":"maria@example.com"}
```

Erros:

- 400 — dados inválidos: `{"error":"mensagem"}`
- 409 — e-mail já cadastrado: `{"error":"mensagem"}`

### POST /auth/login

Request:

```json
{"email":"maria@example.com","password":"senha123"}
```

Resposta 200:

```json
{"token":"..."}
```

Erro:

- 401 — credenciais inválidas: `{"error":"mensagem"}`

Todas as respostas são JSON e os erros usam o formato `{"error":"mensagem"}`.

## 5. Telas e estados

### Login

- Caminho: `frontend/src/pages/Login.tsx`.
- Chegada: tela inicial ou após logout.
- Elementos: título, campo de e-mail, campo de senha, botão "Entrar" e link para cadastro.
- Estados: carregando, erro de credenciais, validação de campos e sucesso.
- O sucesso leva à área conectada.

### Cadastro

- Caminho: `frontend/src/pages/Register.tsx`.
- Chegada: link "Criar conta" na tela de login.
- Elementos: nome, e-mail, senha, botão "Criar conta" e link para login.
- Estados: carregando, validação, e-mail duplicado, erro da API e sucesso.
- O sucesso entra automaticamente na área conectada.

### Área conectada mínima

- Caminho: `frontend/src/App.tsx`.
- Chegada: após cadastro ou login válido.
- Elementos: nome do produto, identificação do usuário conectado e botão "Sair".
- Estados: conectado e erro de autenticação.
- Sair remove o token em memória e volta ao login.

Os estilos seguem `docs/guidelines/design/ui-design-system.md`, com tokens em `frontend/src/styles/tokens.css`.

## 6. Integração frontend ↔ backend

- O frontend centraliza chamadas HTTP em `frontend/src/services/api.ts`.
- A URL base vem de `VITE_API_URL`, com `.env.example` documentado.
- O backend permite a origem do frontend por variável de ambiente, sem usar `*` com credenciais.
- O token recebido no login fica em memória no `AuthContext`.
- Cada chamada protegida envia `Authorization: Bearer <token>`.
- O serviço HTTP converte respostas de erro em mensagens utilizáveis.
- O frontend não grava o token em `localStorage`.

## 7. Ordem de implementação

1. Criar a estrutura de backend e frontend, os manifests e o comando `npm start`.
2. Configurar Express, JSON, CORS, porta por `PORT` e conexão SQLite.
3. Criar o modelo `users` e o serviço de autenticação.
4. Implementar `POST /auth/register` com validação, hash e resposta sem senha.
5. Implementar `POST /auth/login` com validação e emissão do JWT.
6. Implementar o middleware Bearer para rotas protegidas.
7. Criar o serviço HTTP e o contexto de autenticação no frontend.
8. Criar telas de login e cadastro com todos os estados.
9. Conectar o fluxo de cadastro, login e logout ao backend real.
10. Executar testes, build, type-check, CORS e verificação da Definição de pronto.

## 8. Testes

### Backend

- Cadastro válido retorna 201 sem senha.
- Nome, e-mail e senha inválidos retornam 400.
- E-mail duplicado retorna 409.
- Senha é armazenada apenas como hash.
- Login válido retorna 200 com token.
- Credenciais inválidas retornam 401.
- Token ausente ou inválido retorna 401 no middleware.
- Respostas de erro usam o formato `{error}`.

### Frontend

- Validação dos campos antes do envio.
- Estado de carregamento e bloqueio de envio duplicado.
- Exibição de erro de cadastro, e-mail duplicado e credenciais inválidas.
- Cadastro leva à área conectada.
- Login leva à área conectada.
- Logout remove o token e volta ao login.

### Fluxo integrado

- Cadastro → área conectada → logout → login → área conectada.
- O frontend faz uma requisição real ao backend sem erro de CORS.
- Reiniciar o backend mantém o usuário cadastrado no SQLite.

## 9. Riscos e mitigações

- **Conflito Bearer versus cookie HttpOnly:** seguir o contrato explícito do PRD e documentar o trade-off.
- **Sessão perdida ao recarregar:** aceitar o comportamento no escopo atual ou pedir uma mudança futura do contrato.
- **Compatibilidade do SQLite:** validar a biblioteca na versão do Node usada.
- **Exposição do token:** manter o token em memória e nunca gravá-lo em `localStorage`.
- **Erros inconsistentes:** centralizar o tratamento de respostas no serviço HTTP.

## 10. Diagrama

```mermaid
sequenceDiagram
    actor U as Usuário
    participant F as Frontend
    participant A as API Express
    participant D as SQLite

    U->>F: Informa dados de cadastro
    F->>A: POST /auth/register
    A->>D: Cria usuário com hash da senha
    D-->>A: Usuário criado
    A-->>F: 201 {id, name, email}
    F-->>U: Entra na área conectada

    U->>F: Informa e-mail e senha
    F->>A: POST /auth/login
    A->>D: Consulta usuário
    D-->>A: Usuário
    A-->>F: 200 {token}
    F-->>U: Área conectada

    U->>F: Escolhe sair
    F-->>U: Remove token em memória e volta ao login
```
