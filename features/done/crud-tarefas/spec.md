# Spec — crud-tarefas

## Comportamento esperado

### Criar tarefa

- **Given** um usuário autenticado
- **When** envia um título de 1 a 100 caracteres e uma descrição opcional
- **Then** a aplicação cria uma tarefa própria
- **And** responde com a tarefa criada
- **And** a tarefa começa com `completed` igual a `false`
- **And** informa `createdAt` e `updatedAt`

### Dados inválidos na criação

- **Given** um usuário autenticado
- **When** o título está vazio, tem mais de 100 caracteres ou não é texto
- **Then** a aplicação rejeita a criação
- **And** retorna erro em JSON

### Listar tarefas

- **Given** um usuário autenticado
- **When** solicita a lista de tarefas
- **Then** recebe somente as tarefas pertencentes a esse usuário

### Consultar tarefa

- **Given** um usuário autenticado
- **When** consulta uma tarefa própria pelo id
- **Then** recebe a tarefa

### Consultar tarefa inexistente ou de outro usuário

- **Given** um usuário autenticado
- **When** consulta um id inexistente ou pertencente a outro usuário
- **Then** a aplicação retorna 404
- **And** não revela que a tarefa pertence a outro usuário

### Atualizar tarefa

- **Given** um usuário autenticado
- **When** envia uma combinação válida de `title`, `description` e `completed`
- **Then** a aplicação atualiza somente os campos enviados
- **And** retorna a tarefa atualizada
- **And** altera `updatedAt`

### Atualização inválida

- **Given** um usuário autenticado
- **When** envia uma atualização vazia, campo desconhecido ou valor inválido
- **Then** a aplicação rejeita a atualização
- **And** retorna erro em JSON

### Excluir tarefa

- **Given** um usuário autenticado
- **When** exclui uma tarefa própria
- **Then** a aplicação remove a tarefa
- **And** responde com sucesso sem corpo

### Autenticação obrigatória

- **Given** qualquer rota de tarefas
- **When** o cabeçalho `Authorization: Bearer <token>` está ausente ou contém token inválido
- **Then** a aplicação retorna 401

## Casos de borda e erros esperados

- `title` é obrigatório e deve ter de 1 a 100 caracteres.
- `description` é opcional e, quando enviada, deve ser texto.
- `completed` é booleano quando enviado.
- Atualização deve conter pelo menos um campo permitido.
- Campos desconhecidos não são aceitos.
- Uma tarefa inexistente ou de outro usuário retorna 404.
- O usuário autenticado nunca é informado pelo corpo da requisição.
- Toda consulta filtra pelo usuário autenticado.
- `updatedAt` muda em toda atualização válida.
- `DELETE /tasks/:id` responde 204 sem corpo.
- Erros seguem o formato `{"error": "mensagem"}`.
- Todas as respostas com corpo estão em JSON.
