# Métricas de sucesso

## Métricas de adoção

- Percentual de usuários que concluem o cadastro com sucesso.
- Percentual de usuários cadastrados que conseguem entrar na aplicação.
- Percentual de usuários que criam pelo menos uma tarefa após entrar.
- Percentual de sessões que concluem a criação, edição e exclusão de uma tarefa.

## Métricas de qualidade

- Percentual de operações essenciais que retornam o código HTTP esperado.
- Percentual de respostas da API que seguem o formato JSON previsto.
- Percentual de respostas de erro que seguem o formato `{"error": "mensagem"}`.
- Percentual de tarefas que continuam disponíveis após reiniciar a aplicação.
- Percentual de tentativas de acesso a tarefas de outro usuário que são bloqueadas.

## Critérios de sucesso por funcionalidade

### Cadastro, login e logout

- Um usuário consegue criar uma conta com dados válidos e receber uma resposta sem senha.
- Um usuário consegue entrar com credenciais válidas e receber um token.
- Credenciais inválidas são rejeitadas.
- O usuário consegue encerrar a sessão pela interface web.

### CRUD de tarefas com propriedade por usuário

- Usuários autenticados conseguem criar, listar, consultar, editar e excluir suas próprias tarefas.
- Uma tarefa criada começa como pendente.
- Alterações atualizam a informação de atualização da tarefa.
- Tentativas de acessar ou modificar tarefas de outro usuário retornam ausência da tarefa.

### Filtros de tarefas

- O usuário consegue visualizar todas as tarefas, somente pendentes ou somente concluídas.
- A lista exibida corresponde ao filtro selecionado.

### Persistência e verificação de disponibilidade

- As tarefas continuam disponíveis após reiniciar a aplicação.
- A verificação de saúde retorna o estado esperado da aplicação.

### Interface web com mensagens de erro

- Os fluxos de cadastro, login, logout, criação, edição, exclusão e conclusão de tarefas funcionam pelo navegador.
- Mensagens de erro da API são exibidas ao usuário.
