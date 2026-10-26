# Claude Code

#tecnica

O ambiente em que o Cérebro roda: ganchos, permissões, skills, mods e memória.

## Onde usei

| Projeto | Versão | Para quê |
|---|---|---|
| [[Projeto - CerebroNB]] | 2.1 | tudo: o próprio Cérebro |

## O que aprendi

- `CLAUDE.md`, `.claude/settings.json`, skills e memória valem pela **pasta onde a sessão abre**. Ver [[Licao - Gancho so vale na pasta onde a sessao abre]].
- Permissão por padrão de comando casa pelo começo: é política, não fecha a porta. Ver [[Licao - Permissao por prefixo nao pega toda grafia do comando]].
- O Bash da ferramenta mexe em heredoc longo e em barra invertida: conteúdo vai pelo Write, troca com `\` pelo Edit. Ver [[Licao - Heredoc longo quebra no Bash]].
- Mod (painel ao lado do chat) é um módulo de ganchos em TypeScript; vira plugin com um `marketplace.json`.
- Mod vê o turno por dentro: `turn.start`, cada `tool.call` (com o arquivo e o `isError`) e `turn.complete` (com o motivo) — é o que alimenta o painel ao vivo. Subagente traz `agentId` e não conta como tarefa.
- O que um mod faz na interface — preencher o campo de mensagem, abrir painel, toast — supõe a sessão **aberta na tela**: escondida, ela não tem caixa de mensagem e o `$.prompt.fill` não preenche.
- Mod instalado de um marketplace local só atualiza com versão nova no `plugin.json` e `claude plugin update`, e entra em sessão nova.

## Ligações

[[Tecnica - TypeScript]] · [[Tecnica - Git]] · [[Peca - Travas no harness]]
