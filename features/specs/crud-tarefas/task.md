# Tasks — crud-tarefas

## Pendente

- [ ] Implementar em `backend/src/routes/tasks.js` o `PUT /tasks/:id`, com atualização parcial válida, `updatedAt` alterado, respostas 200/400/404 e testes.
- [ ] Implementar em `backend/src/routes/tasks.js` o `DELETE /tasks/:id`, com 204 sem corpo, 404 e testes.
- [ ] Registrar em `backend/src/app.js` as rotas de tarefas e aplicar o middleware Bearer de `backend/src/middleware/auth.js`.
- [ ] Testar em `backend/test/tasks.test.js` o isolamento entre dois usuários em listar, consultar, atualizar e excluir.
- [ ] Testar em `backend/test/tasks.test.js` persistência da tarefa após reiniciar o backend e o formato JSON dos erros.
- [ ] Verificar a Definição de pronto do `rules.md`: testes, type-check, build, servidores, HTTP 200, entrypoint, CORS e revisão de UI.

## Concluído

- [x] Criar em `backend/src/data/database.js` a tabela `tasks`, os campos do modelo e índices por `user_id` e por `id + user_id`.
- [x] Implementar em `backend/src/data/taskRepository.js` criação, listagem, consulta, atualização e exclusão filtradas por `user_id`.
- [x] Implementar em `backend/src/services/taskService.js` validação de título, descrição e atualização parcial, incluindo campos permitidos e atualização de `updatedAt`.
- [x] Implementar em `backend/src/routes/tasks.js` o `POST /tasks`, com tarefa iniciando `completed: false`, resposta 201, validação 400 e testes Supertest.
- [x] Implementar em `backend/src/routes/tasks.js` o `GET /tasks`, retornando somente tarefas do usuário autenticado, com testes de 200 e 401.
- [x] Implementar em `backend/src/routes/tasks.js` o `GET /tasks/:id`, retornando 200 para tarefa própria e 404 para inexistente ou de outro usuário, com testes.
