# Design — crud-tarefas

## 1. Resumo técnico e trade-offs

A feature implementa a API de criação, consulta, atualização e exclusão de tarefas. O backend usa Express, SQLite e o middleware Bearer definido pela feature `cadastro-login-logout`.

Cada tarefa possui `user_id` e toda operação consulta ou altera dados com esse identificador. Isso garante isolamento, mas exige que nenhum endpoint aceite o usuário no corpo ou nos parâmetros.

Os timestamps são armazenados em formato ISO. A atualização altera `updated_at` somente quando a operação é válida.

## 2. Componentes criados ou modificados

### Backend

- `backend/src/routes/tasks.js` — rotas POST, GET, PUT e DELETE.
- `backend/src/services/taskService.js` — validação e regras de tarefa.
- `backend/src/data/taskRepository.js` — acesso às tarefas filtrado por usuário.
- `backend/src/data/database.js` — criação da tabela `tasks` e índices.
- `backend/src/app.js` — registro das rotas de tarefas.
- `backend/src/middleware/auth.js` — validação do token Bearer.

### Testes

- `backend/test/tasks.test.js` — contratos, validações e isolamento entre usuários.

### Documentação

- `features/specs/crud-tarefas/spec.md` — comportamento esperado.
- `features/specs/crud-tarefas/design.md` — este documento.

O projeto usa a stack registrada em `docs/architecture/architecture.md`.

## 3. Modelo de dados

Tabela `tasks`:

- `id` — identificador UUID.
- `user_id` — usuário proprietário.
- `title` — texto obrigatório, de 1 a 100 caracteres.
- `description` — texto opcional.
- `completed` — booleano, começa como `false`.
- `created_at` — timestamp ISO de criação.
- `updated_at` — timestamp ISO da última atualização.

Índices:

- `tasks(user_id)` para listar tarefas do usuário.
- `tasks(id, user_id)` para consulta, alteração e exclusão isoladas.

## 4. Contrato de interface

### POST /tasks

Request:

```json
{"title":"Comprar pão","description":"Na padaria"}
```

Resposta 201:

```json
{"id":"...","title":"Comprar pão","description":"Na padaria","completed":false,"createdAt":"...","updatedAt":"..."}
```

Erros:

- 400 — dados inválidos: `{"error":"mensagem"}`
- 401 — token ausente ou inválido

### GET /tasks

Resposta 200:

```json
[{"id":"...","title":"Comprar pão","description":"Na padaria","completed":false,"createdAt":"...","updatedAt":"..."}]
```

Erros:

- 401 — token ausente ou inválido

### GET /tasks/:id

Resposta 200:

```json
{"id":"...","title":"Comprar pão","description":"Na padaria","completed":false,"createdAt":"...","updatedAt":"..."}
```

Erros:

- 404 — tarefa inexistente ou de outro usuário
- 401 — token ausente ou inválido

### PUT /tasks/:id

Request, com pelo menos um campo:

```json
{"title":"Comprar leite","completed":true}
```

Resposta 200:

```json
{"id":"...","title":"Comprar leite","description":"Na padaria","completed":true,"createdAt":"...","updatedAt":"..."}
```

Erros:

- 400 — atualização vazia ou dados inválidos
- 404 — tarefa inexistente ou de outro usuário
- 401 — token ausente ou inválido

### DELETE /tasks/:id

Resposta:

- 204 — tarefa removida, sem corpo
- 404 — tarefa inexistente ou de outro usuário
- 401 — token ausente ou inválido

Todos os erros usam `{"error":"mensagem"}`.

## 5. Telas e estados

Esta feature cobre somente a API. As telas de criação, edição, conclusão e exclusão são especificadas pela feature `interface-web`.

## 6. Integração frontend ↔ backend

Não há integração direta nesta feature. O frontend da feature `interface-web` usará o serviço HTTP centralizado e enviará o token Bearer em todas as requisições de tarefas.

## 7. Ordem de implementação

1. Criar a tabela `tasks` e o índice por usuário.
2. Implementar o repositório com filtros obrigatórios por `user_id`.
3. Implementar validação de criação e atualização.
4. Implementar `POST /tasks`.
5. Implementar `GET /tasks` e `GET /tasks/:id`.
6. Implementar `PUT /tasks/:id` com atualização de `updated_at`.
7. Implementar `DELETE /tasks/:id`.
8. Registrar as rotas no Express e aplicar o middleware Bearer.
9. Testar contratos, códigos HTTP e isolamento entre usuários.
10. Executar a verificação da Definição de pronto.

## 8. Testes

### Backend

- Criar tarefa válida retorna 201 com `completed: false`.
- Título vazio, maior que 100 caracteres ou não textual retorna 400.
- Descrição opcional aceita texto e rejeita tipos inválidos.
- Listar retorna somente tarefas do usuário autenticado.
- Consultar tarefa própria retorna 200.
- Consultar tarefa inexistente ou de outro usuário retorna 404.
- Atualizar campos permitidos retorna 200 e altera `updatedAt`.
- Atualização vazia, campo desconhecido ou tipo inválido retorna 400.
- Atualizar ou excluir tarefa de outro usuário retorna 404.
- Excluir tarefa própria retorna 204.
- Token ausente ou inválido retorna 401.

### Isolamento

- Criar usuários A e B.
- Criar tarefa para A.
- Confirmar que B não lista, consulta, altera nem exclui essa tarefa.

### Persistência

- Reiniciar o backend e confirmar que a tarefa continua disponível para o mesmo usuário.

## 9. Riscos e mitigações

- **Exposição de tarefas de outro usuário:** aplicar `user_id` em toda consulta e testar com dois usuários.
- **Atualização parcial incorreta:** validar campos permitidos e aplicar somente os campos enviados.
- **Timestamp não alterado:** gerar timestamp novo em toda atualização válida.
- **Tratamento inconsistente de erros:** centralizar respostas de erro no middleware ou handler do Express.
- **Identificador previsível:** usar UUID para o id da tarefa.

## 10. Diagrama

```mermaid
sequenceDiagram
    actor U as Usuário
    participant A as API Express
    participant M as Middleware Bearer
    participant S as Task Service
    participant R as Task Repository
    participant D as SQLite

    U->>A: POST /tasks + Bearer token
    A->>M: Valida token
    M-->>A: user_id
    A->>S: Valida título e descrição
    S->>R: Cria tarefa com user_id
    R->>D: INSERT task
    D-->>R: Task criada
    R-->>S: Task criada
    S-->>A: 201
    A-->>U: Tarefa criada

    U->>A: GET /tasks/:id + Bearer token
    A->>M: Valida token
    M-->>A: user_id
    A->>R: Busca id + user_id
    R->>D: SELECT task WHERE id AND user_id
    D-->>R: Task ou vazio
    R-->>A: Task ou 404
    A-->>U: 200 ou 404
```
