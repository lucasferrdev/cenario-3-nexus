# Tasks — persistencia-health-check

## Pendente

- [ ] Implementar em `backend/src/routes/health.js` o `GET /health`, sem autenticação, respondendo 200 com `{"status":"ok"}`.
- [ ] Registrar em `backend/src/app.js` a rota de saúde e garantir que respostas JSON e erros `{error}` sejam consistentes.
- [ ] Documentar em `.env.example` `PORT`, `DATABASE_FILE` e `VITE_API_URL`.
- [ ] Testar em `backend/test/health.test.js` o contrato 200, JSON, conteúdo `status: "ok"` e ausência de autenticação.
- [ ] Testar em `backend/test/persistence.test.js` o início com `PORT` definida, o padrão 3000 e a rejeição de porta inválida.
- [ ] Testar em `backend/test/persistence.test.js` criação de usuário/tarefa, reinício do processo e recuperação dos dados pelo mesmo arquivo SQLite.
- [ ] Verificar a Definição de pronto do `rules.md`: testes, type-check, build, servidores, HTTP 200, entrypoint, CORS e revisão de UI.

## Concluído

- [x] Criar em `package.json` o script `start` que inicia o backend pelo comando `npm start` na raiz.
- [x] Configurar em `backend/src/server.js` a leitura de `PORT`, usando 3000 como padrão e retornando erro claro para porta inválida.
- [x] Configurar em `backend/src/data/database.js` o caminho SQLite por `DATABASE_FILE`, com valor padrão persistente e criação automática das tabelas sem apagar dados.
