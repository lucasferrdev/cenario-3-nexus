# Verify — interface-web

**Data da verificação:** 11/12/2026
**Resultado:** ⚠️ parcial

## Tasks

- Concluídas: 19/19
- Pendentes: 0

## Critérios do `spec.md`

| Critério | Resultado | Evidência |
|---|---|---|
| Cadastro pela interface → área conectada | ✅ | `app.integration.test.tsx` |
| Login pela interface → área conectada com as tarefas | ✅ | `app.integration.test.tsx` |
| Login inválido → mensagem clara e genérica | ✅ | "E-mail ou senha incorretos" vindo da API, em `role="alert"` |
| Logout → remove o token e volta ao login | ✅ | `app.integration.test.tsx` (fluxo completo termina em logout) |
| Criar tarefa → envia à API e mostra na lista | ✅ | fluxo completo; a lista só muda após sucesso |
| Tarefa inválida → erro junto ao campo, sem envio duplicado | ✅ | `tasks.test.tsx`; `maxLength=100`; botão desabilitado durante o envio |
| Ver tarefas → só as do usuário, com carregamento | ✅ | spinner com `role="status"` (testado); isolamento garantido pela API |
| Editar → atualiza após sucesso da API e mostra o resultado | ✅ | "Tarefa atualizada" (fluxo completo) |
| Excluir → pede confirmação, exclui só após confirmar, cancelar mantém | ✅ | fluxo completo (cancelar mantém e devolve o foco; confirmar remove) |
| Concluir e reabrir → atualiza após sucesso da API | ✅ | "Tarefa concluída" / botão "Reabrir" |
| Filtrar → mostra as tarefas correspondentes | ✅ | Todas → Pendentes → Concluídas (integração) |
| Erros da API → mensagem e nova tentativa | ✅ | carregamento: "Tentar novamente" (testado); ações: alerta de erro, e a ação pode ser repetida |

### Casos de borda

- ✅ Validação no frontend e no backend
- ✅ Erros de formulário junto ao campo (`aria-invalid` + `aria-describedby`)
- ✅ Mensagens sem expor senha ou token
- ⚠️ "Enquanto uma requisição ocorre, o envio é desabilitado": vale para formulários e exclusão, mas **não para Concluir/Reabrir** (ver achados)
- ✅ Lista vazia com mensagem e ação de criar
- ✅ Falha de carregamento com "Tentar novamente"
- ✅ Exclusão com confirmação; cancelar não altera
- ⚠️ Celular, tablet e desktop: CSS com breakpoint de 640px, `min()` e `flex-wrap`, mas **sem verificação visual** (sem navegador disponível)
- ✅ Teclado e foco visível (`:focus-visible` com `--focus-ring`; filtros e diálogo testados por teclado)

## Testes

- Frontend: 21/21 ✅ (componentes, filtros, serviço de API e dois fluxos integrados)
- Backend: 67/67 ✅

## Definição de pronto

- Type-check: sem erros ✅ (também nos arquivos de teste)
- Build: ok ✅
- `http://localhost:5173/` → 200 ✅
- `/src/main.tsx` → 200 ✅
- Frontend → backend sem CORS: preflight de `PUT` com `Authorization`/`Content-Type` e `GET` com `Origin` → `Allow-Origin: http://localhost:5173`, `Allow-Credentials: true` ✅
- `VITE_API_URL` documentado em `.env.example` ✅

## Revisão de UI (`web-interface-guidelines.md`)

```text
## frontend/src/pages/Tasks.tsx

frontend/src/pages/Tasks.tsx:177 - Concluir/Reabrir sem estado de carregamento e sem bloqueio de duplo clique (rules.md §5)
frontend/src/pages/Tasks.tsx:93 - 401 de token expirado não encerra a sessão nem leva ao login
frontend/src/pages/Tasks.tsx:257 - alerta de erro de ação persiste sem botão de fechar (o guia pede que erros fiquem até serem fechados)

## frontend/src/components/ConfirmDialog.tsx

frontend/src/components/ConfirmDialog.tsx:34 - `<dialog open>` não é modal: o Tab sai do diálogo e o fundo continua interativo; usar `showModal()` ou um focus trap com `inert` no fundo

## frontend/src/components/FeedbackAlert.tsx

frontend/src/components/FeedbackAlert.tsx:13 - a região `role="status"` é montada junto com a mensagem; alguns leitores de tela não anunciam. Manter um contêiner `aria-live` sempre montado

## frontend/src/components/TaskForm.tsx

frontend/src/components/TaskForm.tsx:33 - no envio com erro, o foco não vai ao campo de título

## frontend/src/pages/Login.tsx / Register.tsx

ver cadastro-login-logout/verify.md (foco no primeiro erro, `name`, `spellCheck`)

## frontend/src/components/TaskItem.tsx, TaskList.tsx, TaskFilters.tsx

✓ pass
```

## Checklist da seção 11 (`ui-design-system.md`)

- [x] Tokens em arquivo único (`tokens.css`), importado no entrypoint
- [x] Mesma fonte, paleta, raios e botões em todas as telas
- [x] Botões com hover, foco, desabilitado e carregando (exceto Concluir/Reabrir, sem carregando)
- [x] Lista com carregando, vazio e erro
- [x] Erros de campo abaixo do campo; feedback em região de status
- [ ] Ação destrutiva com confirmação acessível: o diálogo existe, com foco inicial em Cancelar, Esc e retorno de foco, mas não é modal
- [x] Contraste 4.5:1+ (texto `#111` e `#6b6b6b` sobre branco; destaque `#1a4be0` com branco)
- [ ] Testado em 390, 768 e 1440 px: não verificado visualmente
- [x] Navegação por teclado (Tab, Enter, Esc)
- [x] Sem placeholders ou lorem ipsum
- [ ] Revisão com `web-interface-guidelines.md` sem pendências: há pendências (acima)

## O que precisa ser corrigido

1. `Tasks.tsx`: marcar a tarefa em atualização (ex: `pendingId`), desabilitar Concluir/Reabrir e mostrar "Salvando…" até a resposta da API.
2. `Tasks.tsx` / `api.ts`: tratar 401 encerrando a sessão e voltando ao login com uma mensagem de sessão expirada.
3. `ConfirmDialog.tsx`: tornar o diálogo modal (`showModal()` com fallback no teste, ou focus trap + `inert`).
4. `FeedbackAlert.tsx` / `Tasks.tsx`: manter uma região `aria-live` sempre montada e permitir fechar o alerta de erro.
5. `TaskForm.tsx`, `Login.tsx`, `Register.tsx`: focar o primeiro campo com erro no envio.
6. Conferir visualmente em 390, 768 e 1440 px, e em 320 px sem rolagem horizontal.
