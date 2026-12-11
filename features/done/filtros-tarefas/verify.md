# Verify — filtros-tarefas

**Data da verificação:** 11/12/2026
**Resultado:** ✅ aprovado

## Tasks

- Concluídas: 11/11
- Pendentes: 0

## Critérios do `spec.md`

| Critério | Resultado | Evidência |
|---|---|---|
| `GET /tasks` sem filtro → todas as tarefas próprias | ✅ | `tasks.test.js` ("sem filtro retorna todas") |
| `?completed=true` → só as concluídas próprias | ✅ | `tasks.test.js` e `curl` no servidor em execução |
| `?completed=false` → só as pendentes próprias | ✅ | `tasks.test.js` |
| Valor inválido → rejeitado com erro JSON | ✅ | `yes`, `1`, vazio, `TRUE` e valor duplicado → 400 `{"error":…}` |
| Filtro na interface mostra as tarefas correspondentes | ✅ | `app.integration.test.tsx` (Todas → Pendentes → Concluídas) e `taskFilters.test.tsx` |
| Isolamento por usuário com filtro | ✅ | `tasks.test.js` ("isola os filtros por usuário"), `taskRepository.test.js` |

### Casos de borda

- ✅ Só `true` e `false` são aceitos (comparação exata)
- ✅ Sem `completed`, retorna todas
- ✅ Valor inválido → 400
- ✅ Filtro aplicado junto com `user_id` na consulta SQL
- ✅ Estado vazio específico de cada filtro ("Nenhuma tarefa pendente. Tudo em dia!", "Nenhuma tarefa concluída ainda.") com a ação "Nova tarefa"
- ✅ Token ausente ou inválido → 401
- ✅ Erros em `{"error":"mensagem"}`

## Testes

- Backend: 67/67 ✅
- Frontend: 21/21 ✅ (filtros: `api.test.ts`, `taskFilters.test.tsx`, `app.integration.test.tsx`)

## Definição de pronto

- Type-check: sem erros ✅
- Build: ok ✅
- Frontend e entrypoint → HTTP 200 ✅
- `GET /tasks?completed=true` com `Origin: http://localhost:5173` → cabeçalhos CORS corretos ✅

## Revisão de UI (`TaskFilters.tsx`, parte de filtros de `Tasks.tsx`, `api.ts`)

```text
## frontend/src/components/TaskFilters.tsx

✓ pass — `<button type="button">`, `role="group"` com `aria-label`, `aria-pressed`, foco visível pelo token global, alvo de 44px, navegável por teclado (testado)

## frontend/src/services/api.ts

✓ pass — query param montado só para true/false; erros da API propagados com a mensagem

## frontend/src/pages/Tasks.tsx (trechos do filtro)

✓ pass — filtro refletido na URL (`?filtro=`), respostas atrasadas descartadas, estados de carregamento, erro com "Tentar novamente" e vazio por filtro
```

- Checklist da seção 11 (itens aplicáveis ao filtro): tokens, botões com estados, lista com carregando, vazio e erro, teclado ✅
- Tokens da "Identidade visual" (`tokens.css`) usados pelos botões do filtro ✅
- Os achados de `Tasks.tsx` fora do filtro (toggle sem carregamento, diálogo não modal) estão em `interface-web/verify.md`.

## Pendências

Nenhuma.
