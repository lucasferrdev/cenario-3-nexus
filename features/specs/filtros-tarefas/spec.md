# Spec — filtros-tarefas

## Comportamento esperado

### Todas as tarefas

- **Given** um usuário autenticado
- **When** solicita `GET /tasks` sem filtro
- **Then** recebe todas as tarefas próprias

### Tarefas concluídas

- **Given** um usuário autenticado
- **When** solicita `GET /tasks?completed=true`
- **Then** recebe somente as tarefas próprias concluídas

### Tarefas pendentes

- **Given** um usuário autenticado
- **When** solicita `GET /tasks?completed=false`
- **Then** recebe somente as tarefas próprias pendentes

### Filtro inválido

- **Given** um usuário autenticado
- **When** informa outro valor para `completed`
- **Then** a aplicação rejeita a requisição
- **And** retorna erro em JSON

### Filtro na interface

- **Given** o usuário está na lista de tarefas
- **When** escolhe Todas, Pendentes ou Concluídas
- **Then** a interface mostra somente as tarefas correspondentes

### Isolamento por usuário

- **Given** há tarefas de usuários diferentes
- **When** um usuário aplica um filtro
- **Then** recebe somente tarefas próprias

## Casos de borda e erros esperados

- `completed` aceita somente os valores `true` e `false`.
- A ausência de `completed` retorna todas as tarefas.
- Um valor inválido retorna 400.
- O filtro é aplicado junto com o usuário autenticado.
- A interface mostra estado vazio quando o filtro não encontra tarefas.
- Token ausente ou inválido retorna 401.
- Erros seguem o formato `{"error":"mensagem"}`.
