# cenario-3-nexus

> Projeto inicializado com [NexusSpec](https://github.com/LucasFerrDev/NexusSpec).

## Fluxo de trabalho

As skills do NexusSpec foram instaladas na sua ferramenta de IA durante o `init`.
Use-as diretamente pelo seu agente na seguinte ordem:

1. **prd** — defina o produto, personas e métricas
2. **specify** — defina stack, tecnologias e design da feature
3. **task** — gere o checklist de implementação da feature
4. **apply** — implemente todas as tasks pendentes automaticamente
5. **verify** — valide a implementação e arquive quando aprovado

## Comandos úteis

```bash
nspec task new --name nome-da-feature        # (opcional) cria a feature; a skill specify também cria
nspec task status                            # exibe progresso de todas as features
nspec task archive nome-da-feature           # arquiva feature concluída em features/done/
nspec open                                   # abre o projeto no editor escolhido
nspec skills add --tool vscode               # gera skills para a ferramenta escolhida
nspec skills remove --tool vscode            # remove as skills da ferramenta escolhida
nspec update                                 # regenera as skills instaladas com a versão atual
```

Para atualizar a própria CLI: `uv tool upgrade nexusspec` ou
`pip install -U git+https://github.com/LucasFerrDev/NexusSpec.git`.

## Estrutura

```
cenario-3-nexus/
├── backend/                   ← servidor/API (criado pela skill apply, se houver)
├── frontend/                  ← interface (criado pela skill apply, se houver)
├── docs/
│   ├── prd/                   ← PRD, personas, métricas
│   ├── architecture/          ← decisões técnicas, épicos, regras (rules.md)
│   └── guidelines/design/     ← guias de interface usados por apply e verify
├── features/
│   ├── specs/                 ← specs das features em desenvolvimento
│   └── done/                  ← features concluídas e arquivadas
```
