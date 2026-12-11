# Verify — cadastro-login-logout

**Data da verificação:** 11/12/2026
**Resultado:** ⚠️ parcial

## Tasks

- Concluídas: 19/19
- Pendentes: 0

## Critérios do `spec.md`

| Critério | Resultado | Evidência |
|---|---|---|
| Cadastro válido → cria a conta sem retornar a senha e entra automaticamente | ✅ | `POST /auth/register` → 201 `{id,name,email}`; `AuthContext.register` faz login em seguida; `app.integration.test.tsx` |
| Dados inválidos → rejeita, informa o campo, erro JSON | ✅ | nome vazio, e-mail inválido e senha de 5 caracteres → 400 com mensagem do campo; validação também no frontend, junto ao campo |
| E-mail já cadastrado → rejeita e informa | ✅ | 409 "Este e-mail já está cadastrado" (sem diferenciar maiúsculas de minúsculas) |
| Login válido → token e área conectada | ✅ | 200 `{token}`; `app.integration.test.tsx` |
| Credenciais inválidas → mensagem genérica | ✅ | senha errada e e-mail inexistente → mesma resposta 401 "E-mail ou senha incorretos" |
| Logout → remove o token e volta ao login | ✅ | `AuthContext.logout` zera o token e o usuário; teste de integração |
| Proteção de rotas → 401 sem token ou com token inválido | ✅ | sem header, `Basic` e token inválido → 401 JSON |
| Mensagens de erro da API exibidas, com nova tentativa possível | ✅ | alerta `role="alert"` nas telas; o formulário mantém os dados |

### Casos de borda

- ✅ Nome, e-mail e senha obrigatórios; formato de e-mail validado; senha com mínimo de 6 caracteres nos dois lados
- ✅ E-mail único (`UNIQUE` + normalização em minúsculas)
- ✅ Senha com bcrypt (custo 12; conferido no banco: `$2b$12$…`); nunca retornada nem logada
- ✅ Erros `{"error": "mensagem"}` em JSON
- ✅ Envio duplicado impedido (`disabled={loading}`, com "Entrando…"/"Criando conta…")
- ✅ Token só em memória (estado React), removido no logout

## Testes

- Backend: 67/67 ✅ (`auth.test.js`, `authService.test.js`, `authMiddleware.test.js`, `authLoginRoute.test.js`)
- Frontend: 21/21 ✅ (`auth.test.tsx`, `app.integration.test.tsx`)

## Definição de pronto

- Type-check: sem erros ✅
- Build: ok ✅
- Frontend e entrypoint → HTTP 200 ✅
- CORS para `http://localhost:5173` ✅

## Revisão de UI e regras do `rules.md`

```text
## frontend/src/pages/Tasks.tsx

frontend/src/pages/Tasks.tsx:93 - erro 401 (token expirado após 2h) vira só "Token inválido" + "Tentar novamente"; a sessão não é encerrada nem o usuário é levado ao login (rules.md §5: rotas logadas → login sem sessão)

## frontend/src/auth/AuthContext.tsx

frontend/src/auth/AuthContext.tsx:40 - após login, `name` recebe o e-mail (o JWT não traz o nome); o cabeçalho mostra o e-mail em vez do nome

## frontend/src/pages/Login.tsx

frontend/src/pages/Login.tsx:20 - no envio com erro, o foco não vai ao primeiro campo inválido
frontend/src/pages/Login.tsx:70 - campo de e-mail sem `name` e sem `spellCheck={false}`
frontend/src/pages/Login.tsx:88 - campo de senha sem `name`

## frontend/src/pages/Register.tsx

frontend/src/pages/Register.tsx:21 - no envio com erro, o foco não vai ao primeiro campo inválido
frontend/src/pages/Register.tsx:74 - campos sem `name`; e-mail (93) sem `spellCheck={false}`
```

- Checklist da seção 11: tokens, mesma identidade visual, labels associados, erros abaixo do campo, contraste dos tokens, sem placeholders ✅
- Responsividade em 390, 768 e 1440 px: não verificada visualmente (sem navegador disponível); o layout usa `min()` e grid
- Segurança: token Bearer em memória, nunca em `localStorage`. O `rules.md` §6 sugere cookie `HttpOnly`, mas o `architecture.md` decide por JWT Bearer em memória; o desvio é documentado e intencional.

## O que precisa ser corrigido

1. Tratar 401 nas chamadas autenticadas: encerrar a sessão (`logout`) e voltar ao login com a mensagem "Sua sessão expirou. Entre novamente."
2. Levar o foco ao primeiro campo com erro no envio de Login e Register.
3. Adicionar `name` aos campos e `spellCheck={false}` nos campos de e-mail.
4. (Recomendado) Exibir o nome do usuário após o login: incluir `name` no payload do JWT ou retorná-lo no `/auth/login`.
