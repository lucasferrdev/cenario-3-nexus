# Spec — interface-web

## Comportamento esperado

### Cadastro pela interface

- **Given** um visitante está na tela de cadastro
- **When** informa nome, e-mail válido e senha com no mínimo 6 caracteres
- **Then** a interface cria a conta
- **And** leva o usuário à área conectada

### Login pela interface

- **Given** um visitante está na tela de login
- **When** informa credenciais válidas
- **Then** a interface entra na área conectada
- **And** mostra as tarefas do usuário

### Login inválido

- **Given** um visitante tenta entrar
- **When** a API rejeita as credenciais
- **Then** a interface mostra uma mensagem clara
- **And** não revela qual campo está errado

### Logout pela interface

- **Given** um usuário está conectado
- **When** escolhe sair
- **Then** a interface remove o token da sessão atual
- **And** volta para a tela de login

### Criar tarefa

- **Given** um usuário conectado
- **When** informa um título válido e uma descrição opcional
- **Then** a interface envia a tarefa à API
- **And** mostra a tarefa criada na lista

### Criar tarefa inválida

- **Given** um usuário conectado
- **When** envia título vazio ou maior que 100 caracteres
- **Then** a interface mostra o erro junto ao campo
- **And** não envia uma requisição duplicada

### Ver tarefas

- **Given** um usuário conectado
- **When** entra na área de tarefas
- **Then** a interface mostra somente as tarefas desse usuário
- **And** apresenta carregamento enquanto busca os dados

### Editar tarefa

- **Given** uma tarefa própria está exibida
- **When** o usuário altera título, descrição ou conclusão e confirma
- **Then** a interface atualiza a tarefa após sucesso da API
- **And** mostra o resultado ao usuário

### Excluir tarefa

- **Given** uma tarefa própria está exibida
- **When** o usuário escolhe excluir
- **Then** a interface pede confirmação
- **And** exclui somente após confirmar
- **And** cancelar mantém a tarefa

### Concluir e reabrir tarefa

- **Given** uma tarefa própria está exibida
- **When** o usuário marca ou desmarca a conclusão
- **Then** a interface atualiza o estado da tarefa após sucesso da API

### Filtrar tarefas

- **Given** o usuário está na lista de tarefas
- **When** escolhe Todas, Pendentes ou Concluídas
- **Then** a interface mostra somente as tarefas correspondentes ao filtro

### Erros da API

- **Given** uma ação retorna erro da API
- **When** a interface recebe a resposta
- **Then** mostra a mensagem ao usuário
- **And** permite tentar novamente

## Casos de borda e erros esperados

- A interface valida campos no frontend e o backend também valida.
- Erros de formulário aparecem junto ao campo que deve ser corrigido.
- Credenciais inválidas mostram uma mensagem genérica.
- Erros da API são exibidos sem expor senha ou token.
- Enquanto uma requisição ocorre, o envio é desabilitado e o carregamento é mostrado.
- Lista vazia mostra uma mensagem e uma ação para criar a primeira tarefa.
- Falha de carregamento mostra o erro e uma opção para tentar novamente.
- Excluir é uma ação destrutiva e exige confirmação.
- Cancelar a confirmação não altera a tarefa.
- A interface funciona em celular, tablet e desktop.
- A navegação é possível por teclado e o foco é visível.
