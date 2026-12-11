# Arquitetura do Projeto: cenario-3-nexus

## Visão Geral

Aplicação de lista de tarefas com API REST em Node.js/Express e frontend web. A API autentica usuários e gerencia dados privados por usuário. O frontend consome a API e apresenta os fluxos essenciais no navegador.

## Stack Tecnológico

### Backend

- **Linguagem:** JavaScript
- **Framework:** Express
- **Runtime:** Node.js

### Frontend

- **Framework:** React
- **Linguagem:** TypeScript
- **Build:** Vite

### Database

- **Principal:** SQLite em arquivo
- **Cache:** Não aplicável
- **Search:** Não aplicável

### Ferramentas & Dependências

- **Testes:** Jest + Supertest no backend; Vitest + Testing Library no frontend
- **Build & Deploy:** npm scripts; Vite para build do frontend
- **Observabilidade:** Logs básicos do servidor
- **Authentication:** JWT em token Bearer

## Padrões & Arquitetura

### Padrão de Design

Arquitetura em camadas simples: rotas HTTP, serviços de aplicação, middleware de autenticação e acesso a dados.

### Estrutura do Projeto

```text
cenario-3-nexus/
├── backend/        ← API Express, rotas, serviços e acesso ao SQLite
├── frontend/       ← interface React/TypeScript/Vite
├── docs/           ← PRD, arquitetura e guias
├── features/       ← specs das features
└── package.json    ← comando de inicialização da aplicação
```

### Comunicação entre Componentes

O frontend chama a API pela URL definida em `VITE_API_URL`. O backend permite a origem do frontend por variável de ambiente e responde em JSON. O token recebido no login é enviado em `Authorization: Bearer <token>`.

## Identidade visual

- **Paleta:** `sheet-blue` — neutra e objetiva, adequada a uma ferramenta de produtividade.
  - Fundo `#ffffff` · Superfície `#f4f4f4` · Texto `#111111` · Texto secundário `#6b6b6b`
  - Destaque `#1a4be0` (texto sobre ele `#ffffff`) · Sucesso `#1f7a4d` · Erro `#b42318` · Aviso `#b54708`
- **Tipografia:** Instrument Sans / Instrument Sans
- **Raio:** `soft`
- **Densidade:** confortável
- **Tokens:** `frontend/src/styles/tokens.css`
- **Estilização:** CSS puro

## Integrações Externas

Não há integrações externas no escopo atual.

## Segurança

- Senhas com hash forte.
- JWT para autenticação Bearer.
- Token mantido em memória no frontend, nunca em `localStorage`.
- Dados de usuários isolados por usuário autenticado nas rotas de tarefas.
- Segredos apenas em variáveis de ambiente.

## Performance & Escalabilidade

O SQLite em arquivo é suficiente para o escopo atual. Para crescimento distribuído, será necessário avaliar outro banco e uma estratégia de autenticação mais robusta.

## Observações Importantes

- A aplicação deve iniciar com `npm start`.
- A porta vem de `PORT`, com padrão 3000.
- Todas as respostas da API devem estar em JSON.
- Erros seguem o formato `{"error":"mensagem"}`.
- O contrato do PRD usa Bearer token. A regra geral de cookie HttpOnly do `rules.md` foi registrada como conflito a ser resolvido antes de qualquer mudança desse contrato.

---

**Última atualização:** 2026-12-11
**Atualizado por:** skill specify
