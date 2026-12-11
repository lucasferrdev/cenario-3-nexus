# Tasks — cadastro-login-logout

## Pendente

- [ ] Criar `frontend/src/styles/tokens.css`, `base.css` e `components.css` com a identidade `sheet-blue`, Instrument Sans, raio soft e estados visuais.
- [ ] Criar `frontend/src/services/api.ts` com `VITE_API_URL`, chamadas de cadastro/login, headers JSON e tratamento de erros `{error}`.
- [ ] Criar `frontend/src/auth/AuthContext.tsx` com token em memória, cadastro, login, logout e remoção ao sair.
- [ ] Criar `frontend/src/pages/Login.tsx` com validação, carregamento, erro genérico, sucesso e link para cadastro.
- [ ] Criar `frontend/src/pages/Register.tsx` com validação, carregamento, erro de duplicidade, sucesso e link para login.
- [ ] Conectar `frontend/src/App.tsx` às rotas de login/cadastro/área conectada e proteger a área sem sessão.
- [ ] Estilizar login, cadastro e área conectada com todos os estados, responsividade, foco, acessibilidade e contraste.
- [ ] Integrar cadastro, login e logout ao backend real, mantendo o token em memória e exibindo mensagens da API.
- [ ] Testar os componentes e o contexto de autenticação com Vitest/Testing Library, incluindo validações, erros e logout.
- [ ] Testar o fluxo integrado pela interface: cadastro → área conectada → logout → login → área conectada, com uma requisição real e CORS.
- [ ] Verificar a Definição de pronto do `rules.md`: testes, type-check, build, servidores, HTTP 200, entrypoint, CORS e revisão de UI.

## Concluído

- [x] Criar `package.json` raiz com `npm start`, manifests do backend e frontend e scripts de desenvolvimento/teste/build.
- [x] Configurar em `backend/src/server.js` e `backend/src/app.js` o Express, JSON, `PORT` com padrão 3000, CORS configurável e handlers de erro `{error}`.
- [x] Configurar em `backend/src/data/database.js` o SQLite em arquivo e criar a tabela `users` com e-mail único.
- [x] Implementar em `backend/src/services/authService.js` validação de nome/e-mail/senha, hash forte e consulta de usuários.
- [x] Implementar em `backend/src/routes/auth.js` o `POST /auth/register`, incluindo 201 sem senha, 400 e 409, com testes Supertest.
- [x] Implementar em `backend/src/routes/auth.js` o `POST /auth/login`, incluindo token JWT, 200, 401 genérico e testes Supertest.
- [x] Implementar em `backend/src/middleware/auth.js` a validação de `Authorization: Bearer <token>` e testar token ausente/inválido.
- [x] Criar `frontend/index.html`, `frontend/src/main.tsx`, `frontend/src/App.tsx`, `vite.config.ts` e os scripts de build/test do frontend.
