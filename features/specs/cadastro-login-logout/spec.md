# Spec — cadastro-login-logout

## Comportamento esperado

### Cadastro válido

- **Given** um usuário ainda não cadastrado
- **When** informa nome obrigatório, e-mail válido e senha com no mínimo 6 caracteres
- **Then** a aplicação cria a conta e responde com sucesso, sem retornar a senha
- **And** o usuário entra automaticamente na área conectada

### Dados inválidos no cadastro

- **Given** um usuário tenta criar uma conta
- **When** o nome está vazio, o e-mail está vazio ou inválido, ou a senha tem menos de 6 caracteres
- **Then** a aplicação rejeita o cadastro
- **And** informa o campo que deve ser corrigido
- **And** retorna uma resposta de erro em JSON

### E-mail já cadastrado

- **Given** já existe uma conta com um e-mail
- **When** outro cadastro usa o mesmo e-mail
- **Then** a aplicação rejeita o cadastro
- **And** informa que o e-mail já está em uso

### Login válido

- **Given** existe uma conta com e-mail e senha válidos
- **When** o usuário envia essas credenciais
- **Then** a aplicação autentica o usuário
- **And** retorna um token para acessar as rotas protegidas
- **And** o frontend leva o usuário à área conectada

### Credenciais inválidas

- **Given** o usuário tenta entrar
- **When** o e-mail ou a senha estão incorretos
- **Then** a aplicação rejeita o login
- **And** mostra uma mensagem genérica, sem revelar qual campo está errado

### Logout

- **Given** um usuário está conectado
- **When** escolhe sair
- **Then** o token da sessão atual é removido
- **And** o usuário volta para a tela de login

### Proteção de rotas

- **Given** uma rota protegida exige autenticação
- **When** o cabeçalho `Authorization: Bearer <token>` está ausente ou contém um token inválido
- **Then** a aplicação rejeita a requisição
- **And** retorna erro de autenticação

### Mensagens de erro da API

- **Given** a API retorna um erro
- **When** o frontend recebe a resposta
- **Then** a mensagem é exibida ao usuário
- **And** o usuário consegue corrigir os dados ou tentar novamente

## Casos de borda e erros esperados

- Nome, e-mail e senha são obrigatórios no cadastro.
- O e-mail deve estar em formato válido.
- A senha deve ter no mínimo 6 caracteres.
- O e-mail é tratado como identificador único.
- A senha nunca é armazenada em texto puro.
- A senha nunca aparece em respostas ou mensagens de erro.
- Credenciais inválidas retornam uma mensagem genérica.
- Respostas de erro seguem o formato `{"error": "mensagem"}`.
- Todas as respostas da API estão em JSON.
- O frontend impede envio duplicado enquanto uma requisição está em andamento.
- O frontend mantém o token apenas em memória e remove-o ao sair.
