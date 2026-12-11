# Design — persistencia-health-check

## 1. Resumo técnico e trade-offs

A feature configura inicialização com `npm start`, porta por variável de ambiente e persistência em SQLite. A rota `/health` confirma que o processo está ativo.

SQLite em arquivo oferece persistência simples e não exige servidor externo. O trade-off é que o arquivo depende de um caminho estável no sistema.

## 2. Componentes criados ou modificados

### Projeto

- `package.json` — script `start` da aplicação.
- `.env.example` — `PORT`, origem do frontend e caminho do banco.

### Backend

- `backend/package.json` — scripts de servidor e testes.
- `backend/src/server.js` — leitura de `PORT` e inicialização.
- `backend/src/app.js` — configuração do Express e handlers de erro.
- `backend/src/routes/health.js` — rota `GET /health`.
- `backend/src/data/database.js` — abertura do SQLite e criação das tabelas.

### Testes

- `backend/test/health.test.js` — contrato da rota de saúde.
- `backend/test/persistence.test.js` — dados após reinício.

### Documentação

- `features/specs/persistencia-health-check/spec.md`
- `features/specs/persistencia-health-check/design.md`

A stack está registrada em `docs/architecture/architecture.md`.

## 3. Modelo de dados

O banco SQLite usa um arquivo persistente. As tabelas `users` e `tasks` são criadas automaticamente e seus dados são mantidos entre inicializações.

O caminho do banco vem de `DATABASE_FILE`, com valor padrão local. O arquivo não deve ficar em diretório temporário.

## 4. Contrato de interface

### GET /health

Resposta 200:

```json
{"status":"ok"}
```

Não exige autenticação.

Todas as respostas com corpo estão em JSON. Erros seguem `{"error":"mensagem"}`.

## 5. Telas e estados

Esta feature não possui tela própria. A disponibilidade é observada por `GET /health` e pela persistência dos dados na interface.

## 6. Integração frontend ↔ backend

O frontend usa a URL base definida em `VITE_API_URL`. O backend usa `PORT` para escutar. A origem do frontend é configurada no CORS.

## 7. Ordem de implementação

1. Criar o script `npm start` na raiz.
2. Configurar `PORT` com padrão 3000.
3. Configurar o caminho do SQLite por variável.
4. Abrir o banco e criar tabelas sem apagar dados existentes.
5. Implementar `GET /health`.
6. Configurar handlers JSON para erros.
7. Testar inicialização e porta.
8. Criar dados, reiniciar e confirmar persistência.
9. Executar a verificação da Definição de pronto.

## 8. Testes

### Inicialização

- `npm start` inicia o servidor.
- `PORT=4000` faz o servidor escutar em 4000.
- Sem `PORT`, o servidor escuta em 3000.

### Health

- `GET /health` retorna 200.
- A resposta é JSON e contém `status: "ok"`.
- A rota não exige token.

### Persistência

- Criar usuário e tarefa.
- Encerrar o processo.
- Iniciar novamente.
- Consultar o mesmo usuário e confirmar que os dados continuam.
- Confirmar que o arquivo SQLite permanece.

## 9. Riscos e mitigações

- **Arquivo apagado ao reiniciar:** usar caminho estável e testar o reinício.
- **Porta inválida:** validar `PORT` e mostrar erro claro.
- **Banco criado em diretório temporário:** definir valor padrão persistente e documentar `DATABASE_FILE`.
- **Health falso positivo:** a rota representa apenas processo ativo, conforme o contrato.

## 10. Diagrama

```mermaid
sequenceDiagram
    actor O as Operador
    participant P as npm start
    participant S as Servidor Express
    participant D as SQLite

    O->>P: npm start
    P->>S: Inicia com PORT ou 3000
    S->>D: Abre arquivo e cria tabelas
    D-->>S: Banco pronto
    S-->>O: Servidor disponível

    O->>S: GET /health
    S-->>O: 200 {"status":"ok"}

    O->>S: Encerra processo
    O->>P: npm start novamente
    P->>S: Reinicia servidor
    S->>D: Reabre o mesmo arquivo
    D-->>S: Dados existentes
```
