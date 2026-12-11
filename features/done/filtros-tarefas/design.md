# Design — filtros-tarefas

## 1. Resumo técnico e trade-offs

A feature estende `GET /tasks` com o query param opcional `completed`. O backend valida o valor e filtra por `completed` junto com `user_id`.

A interface usa o mesmo contrato para mostrar Todas, Pendentes e Concluídas. A filtragem acontece no backend, evitando divergir do contrato da API.

## 2. Componentes criados ou modificados

### Backend

- `backend/src/routes/tasks.js` — leitura de `completed`.
- `backend/src/services/taskService.js` — validação do filtro.
- `backend/src/data/taskRepository.js` — consulta com `completed` e `user_id`.
- `backend/test/tasks.test.js` — testes dos filtros.

### Frontend

- `frontend/src/components/TaskFilters.tsx` — seleção do filtro.
- `frontend/src/services/api.ts` — envio de `completed=true|false`.
- `frontend/src/pages/Tasks.tsx` — estado do filtro e lista.

### Documentação

- `features/specs/filtros-tarefas/spec.md`
- `features/specs/filtros-tarefas/design.md`

A stack está registrada em `docs/architecture/architecture.md`.

## 3. Modelo de dados

O filtro usa o campo `completed` da tabela `tasks`:

- `completed = true` — tarefa concluída.
- `completed = false` — tarefa pendente.

A consulta sempre inclui `user_id`.

## 4. Contrato de interface

### GET /tasks

Sem query param:

```http
GET /tasks
```

Retorna todas as tarefas próprias.

### GET /tasks?completed=true

Retorna somente tarefas concluídas do usuário.

### GET /tasks?completed=false

Retorna somente tarefas pendentes do usuário.

Erros:

- 400 — `completed` diferente de `true` ou `false`: `{"error":"mensagem"}`
- 401 — token ausente ou inválido

## 5. Telas e estados

### Filtros

- Caminho: `frontend/src/components/TaskFilters.tsx`.
- Elementos: opções Todas, Pendentes e Concluídas.
- Estados: filtro selecionado, carregamento e erro.
- A opção selecionada permanece visível.

### Lista filtrada

- Caminho: `frontend/src/pages/Tasks.tsx`.
- Estado vazio: mensagem específica do filtro e ação para criar tarefa.
- Erro: mensagem da API e opção para tentar novamente.

## 6. Integração frontend ↔ backend

- O serviço HTTP monta `?completed=true` ou `?completed=false`.
- Sem filtro, não envia query param.
- O token Bearer é enviado em todas as chamadas.
- Erros de filtro são exibidos pela interface.

## 7. Ordem de implementação

1. Ler `completed` em `GET /tasks`.
2. Validar somente `true` ou `false`.
3. Aplicar o filtro junto com `user_id` no repositório.
4. Retornar 400 para valor inválido.
5. Criar os controles Todas, Pendentes e Concluídas.
6. Enviar o query param correspondente.
7. Resolver estado vazio e erro do filtro.
8. Testar API e interface.

## 8. Testes

### Backend

- Sem filtro retorna todas as tarefas próprias.
- `true` retorna somente concluídas.
- `false` retorna somente pendentes.
- Valor inválido retorna 400.
- Usuário A não recebe tarefas de B após aplicar filtro.
- Token ausente ou inválido retorna 401.

### Frontend

- Todas mostra a lista completa.
- Pendentes mostra somente tarefas não concluídas.
- Concluídas mostra somente tarefas concluídas.
- Filtro sem resultados mostra estado vazio.
- Erro da API é exibido.

## 9. Riscos e mitigações

- **Filtro ignorado:** validar o query param e testar a resposta da API.
- **Exposição de dados:** aplicar `user_id` na consulta.
- **Valor inválido aceito:** aceitar somente os textos exatos `true` e `false`.
- **Estado vazio confuso:** mostrar mensagem específica do filtro.

## 10. Diagrama

```mermaid
sequenceDiagram
    actor U as Usuário
    participant F as Frontend
    participant A as API Express
    participant R as Task Repository
    participant D as SQLite

    U->>F: Escolhe Pendentes
    F->>A: GET /tasks?completed=false + Bearer token
    A->>A: Valida completed=false
    A->>R: Lista por user_id e completed=false
    R->>D: SELECT tasks WHERE user_id AND completed=false
    D-->>R: Lista pendente
    R-->>A: Lista
    A-->>F: 200 lista
    F-->>U: Mostra tarefas pendentes
```
