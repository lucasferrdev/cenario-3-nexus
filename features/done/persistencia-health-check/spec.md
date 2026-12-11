# Spec — persistencia-health-check

## Comportamento esperado

### Inicialização

- **Given** o projeto está configurado
- **When** o usuário executa `npm start`
- **Then** a aplicação inicia sem erro

### Porta

- **Given** a variável `PORT` está definida
- **When** a aplicação inicia
- **Then** o servidor usa essa porta

### Porta padrão

- **Given** a variável `PORT` não está definida
- **When** a aplicação inicia
- **Then** o servidor usa a porta 3000

### Verificação de saúde

- **Given** a aplicação está ativa
- **When** recebe `GET /health`
- **Then** responde com sucesso
- **And** retorna `{"status":"ok"}`

### Persistência após reinício

- **Given** usuários e tarefas foram gravados
- **When** a aplicação é encerrada e iniciada novamente
- **Then** os dados continuam disponíveis

### Respostas da API

- **Given** a API responde a uma requisição
- **When** há corpo na resposta
- **Then** o corpo está em JSON
- **And** erros seguem o formato `{"error":"mensagem"}`

## Casos de borda e erros esperados

- `PORT` inválida causa uma mensagem clara e impede inicialização incorreta.
- O arquivo SQLite não é apagado ao reiniciar.
- O caminho do banco é configurável e não aponta para diretório temporário.
- `GET /health` não exige autenticação.
- `GET /health` sempre responde em JSON.
- O banco é criado automaticamente quando não existe.
- Dados existentes não são sobrescritos ao iniciar novamente.
