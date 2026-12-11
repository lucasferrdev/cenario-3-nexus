# Tasks — interface-web

## Pendente

- [ ] Verificar uma requisição real do frontend ao backend sem erro de CORS e confirmar `VITE_API_URL` no `.env.example`.
- [ ] Verificar a Definição de pronto do `rules.md`: testes, type-check, build, servidores, HTTP 200, entrypoint, CORS e revisão de UI.

## Concluído

- [x] Completar `frontend/src/App.tsx` com rotas reais de login, cadastro e área de tarefas, proteção por sessão e navegação de logout.
- [x] Completar `frontend/src/services/api.ts` com métodos de cadastro, login, criação, listagem, consulta, edição, conclusão, exclusão e filtros, usando `VITE_API_URL` e Bearer.
- [x] Completar `frontend/src/auth/AuthContext.tsx` para manter o token em memória, executar cadastro/login/logout e disponibilizar o usuário conectado.
- [x] Integrar `frontend/src/pages/Login.tsx` ao backend com validação, carregamento, erro genérico e link para cadastro.
- [x] Integrar `frontend/src/pages/Register.tsx` ao backend com validação, carregamento, e-mail duplicado e entrada automática.
- [x] Criar `frontend/src/pages/Tasks.tsx` com cabeçalho, usuário, botão Sair, estados carregando/vazio/erro/sucesso e fluxo de tarefas.
- [x] Criar `frontend/src/components/TaskForm.tsx` para criar e editar tarefas, com validação de título, descrição, carregamento e mensagens de erro.
- [x] Criar `frontend/src/components/TaskList.tsx` e `TaskItem.tsx` para listar tarefas, editar, concluir/reabrir e mostrar tarefa concluída.
- [x] Criar `frontend/src/components/TaskFilters.tsx` com Todas, Pendentes e Concluídas e integrar o filtro à consulta da API.
- [x] Criar `frontend/src/components/ConfirmDialog.tsx` para excluir tarefa, com foco inicial em Cancelar, Esc e cancelamento sem alteração.
- [x] Criar `frontend/src/components/FeedbackAlert.tsx` e conectar mensagens de sucesso/erro da API aos fluxos da interface.
- [x] Integrar em `frontend/src/pages/Tasks.tsx` criação e listagem da API, atualizando a lista somente após sucesso.
- [x] Integrar edição e conclusão/reabertura da tarefa ao `PUT /tasks/:id`, mantendo o estado visual após resposta válida.
- [x] Integrar exclusão ao `DELETE /tasks/:id`, usando confirmação e removendo a tarefa somente após sucesso.
- [x] Aplicar em todas as telas e componentes os tokens existentes, estilos responsivos, foco, contraste, estados desabilitados e acessibilidade.
- [x] Testar componentes e estados com Vitest/Testing Library, incluindo validações, carregamento, vazio, erro, filtros e cancelamento.
- [x] Testar em `frontend/test/app.integration.test.tsx` o fluxo completo pela interface: cadastro → tarefas → criar → listar → editar → concluir → filtrar → excluir → logout.
