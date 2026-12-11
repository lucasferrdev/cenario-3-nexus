# Tasks — filtros-tarefas

## Pendente

- [ ] Alterar em `backend/src/data/taskRepository.js` a listagem para combinar `user_id` com o filtro `completed` quando fornecido.
- [ ] Alterar em `backend/src/routes/tasks.js` o `GET /tasks` para ler o query param opcional, manter sem filtro para todas e retornar erro JSON para valor inválido.
- [ ] Testar em `backend/test/tasks.test.js` todas, concluídas, pendentes, valor inválido, token ausente/inválido e isolamento entre usuários.
- [ ] Criar `frontend/src/components/TaskFilters.tsx` com opções Todas, Pendentes e Concluídas, estado selecionado e acessibilidade.
- [ ] Alterar `frontend/src/services/api.ts` para montar `GET /tasks?completed=true|false` e omitir o query param em Todas.
- [ ] Conectar `frontend/src/pages/Tasks.tsx` ao estado do filtro e recarregar a lista pela API quando a opção mudar.
- [ ] Resolver em `frontend/src/pages/Tasks.tsx` os estados de carregamento, erro, tentativa novamente e vazio específico do filtro.
- [ ] Testar em Vitest/Testing Library a seleção dos filtros, o query param enviado, o estado vazio e a exibição de erros.
- [ ] Testar em `frontend/test/app.integration.test.tsx` o fluxo pela interface: Todas → Pendentes → Concluídas, com dados correspondentes da API.
- [ ] Verificar a Definição de pronto do `rules.md`: testes, type-check, build, servidores, HTTP 200, entrypoint, CORS e revisão de UI.

## Concluído

- [x] Implementar em `backend/src/services/taskService.js` a validação de `completed`, aceitando somente `true` ou `false` e rejeitando valores inválidos com 400.
