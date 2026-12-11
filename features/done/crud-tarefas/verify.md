# Verify — crud-tarefas

**Data da verificação:** 11/12/2026
**Resultado:** ✅ aprovado

## Tasks

- Concluídas: 12/12
- Pendentes: 0

## Critérios do `spec.md`

Verificados com os testes automatizados e com chamadas reais a uma instância temporária da API (banco temporário).

| Critério | Resultado | Evidência |
|---|---|---|
| Criar tarefa (título de 1 a 100 caracteres, descrição opcional) → 201, `completed: false`, `createdAt`/`updatedAt` | ✅ | `POST /tasks` → 201 com todos os campos |
| Criação inválida (vazio, >100, não texto) → erro JSON | ✅ | título de 101 caracteres → 400; `title: 123` → 400; `description: 5` → 400 |
| Listar retorna somente as tarefas do usuário | ✅ | `tasks.test.js`, `taskRepository.test.js` |
| Consultar tarefa própria | ✅ | `GET /tasks/:id` → 200 |
| Inexistente ou de outro usuário → 404, sem revelar o dono | ✅ | as duas situações → 404 "Tarefa não encontrada" |
| Atualizar só os campos enviados, alterar `updatedAt` | ✅ | `PUT {"description":"nova"}` mantém o título e altera `updatedAt` |
| Atualização inválida (vazia, campo desconhecido, valor inválido) → erro JSON | ✅ | `{}`, `{"foo":1}` e `{"completed":"sim"}` → 400 |
| Excluir própria → 204 sem corpo | ✅ | `DELETE` → `HTTP/1.1 204 No Content` |
| Autenticação obrigatória → 401 | ✅ | sem header, `Basic` e token inválido → 401 JSON |

### Casos de borda

- ✅ `completed` só aceita booleano; atualização exige ao menos um campo permitido
- ✅ Tarefa de outro usuário → 404 em `GET`, `PUT` e `DELETE`
- ✅ O usuário vem só do token: um `userId` enviado no corpo é ignorado e a tarefa pertence ao usuário autenticado
- ✅ Toda consulta filtra por `user_id`
- ✅ `updatedAt` muda em toda atualização válida (com garantia de incremento)
- ✅ Erros em `{"error": "mensagem"}`; respostas com corpo em JSON

## Testes

- Backend: 67/67 ✅ (inclui `tasks.test.js`, `taskService.test.js`, `taskRepository.test.js` e persistência)
- Frontend: 21/21 ✅ (o fluxo criar → editar → concluir → excluir pela interface está em `app.integration.test.tsx`)

## Definição de pronto

- Type-check: sem erros ✅
- Build: ok ✅
- Frontend e entrypoint → HTTP 200 ✅
- CORS para `http://localhost:5173`, incluindo o preflight de `PUT` com `Authorization` ✅

## Revisão de UI e regras do `rules.md`

- A spec desta feature é de API. Os cenários do usuário (criar, listar, editar, concluir e excluir) podem ser executados pela interface, que é avaliada em `interface-web`.
- `GET /tasks/:id` não é usado pela interface; é um contrato só de API, coberto por testes.
- Isolamento de dados por usuário no backend, com teste ✅
- Endpoints testados, incluindo o isolamento ✅

## Observação (sem impacto no resultado)

- Em `POST /tasks`, campos desconhecidos (ex: `userId`) são ignorados, não rejeitados. O `spec.md` lista "Campos desconhecidos não são aceitos" junto às regras de atualização, onde a regra é cumprida (400). Se a regra também valer para a criação, ajustar `validateCreate`.

## Pendências

Nenhuma.
