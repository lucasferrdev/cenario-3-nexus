# PRD — cenario-3-nexus

## Visão geral

O cenario-3-nexus é uma aplicação de lista de tarefas para usuários criarem uma conta, entrarem na aplicação e gerenciarem tarefas pessoais. Cada usuário acessa somente suas próprias tarefas, com uma interface web que consome uma API REST.

## Objetivo

Permitir que usuários concluam o fluxo de cadastro e login, criem e acompanhem suas tarefas privadas, e mantenham esses dados após reiniciar a aplicação.

O produto será considerado bem-sucedido quando:

- usuários conseguirem concluir o cadastro e o login;
- tarefas persistirem após reiniciar a aplicação;
- todas as operações essenciais responderem com os códigos, formatos e regras previstos.

## Funcionalidades principais

1. **Cadastro, login e logout**
   - Criar conta com nome, e-mail e senha válidos.
   - Entrar com e-mail e senha.
   - Encerrar a sessão pela interface web.

2. **CRUD de tarefas com propriedade por usuário**
   - Criar, listar, consultar, editar e excluir tarefas.
   - Garantir que cada usuário veja e altere somente suas próprias tarefas.
   - Marcar e desmarcar tarefas como concluídas.

3. **Filtros de tarefas**
   - Visualizar todas as tarefas, apenas pendentes ou apenas concluídas.

4. **Persistência e verificação de disponibilidade**
   - Manter os dados após reiniciar a aplicação.
   - Disponibilizar uma verificação de saúde da aplicação.

5. **Interface web com mensagens de erro**
   - Permitir os fluxos essenciais pelo navegador.
   - Exibir mensagens de erro retornadas pela API, como login inválido ou título vazio.

## Restrições e premissas

- A aplicação deve ser desenvolvida em Node.js com Express.
- A aplicação deve iniciar com o comando `npm start`.
- A porta deve ser lida da variável de ambiente `PORT`, com padrão 3000.
- Todas as respostas da API devem estar em JSON.
- Respostas de erro devem seguir o formato `{"error": "mensagem"}`.
- Os dados devem continuar existindo após reiniciar a aplicação.
- As rotas de tarefas exigem autenticação por cabeçalho `Authorization: Bearer <token>`.
- Cada usuário só pode acessar suas próprias tarefas.
- Senhas não podem ser armazenadas em texto puro.

## Fora do escopo

- Recuperação de senha.
- Confirmação de e-mail.
- Compartilhamento de tarefas.
- Recursos sociais.
