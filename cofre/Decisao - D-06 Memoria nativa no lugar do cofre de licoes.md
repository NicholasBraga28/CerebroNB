# D-06 — Memória nativa no lugar do cofre de lições

#decisao · 2026-10-23

## Contexto

O Cérebro original tinha **dois** armazenamentos para o mesmo tipo de fato: a memória do Claude (um arquivo por fato, índice `MEMORY.md`) e um cofre Obsidian de lições com o `licoes.ps1` em volta.

## Decisão

Um store só para **fato e lição**: a memória nativa, em `~/.claude/projects/.../memory/`. O `licoes.ps1` e o cofre de lições saem.

## Motivo

Dois stores para o mesmo fato é duplicação que apodrece: a lição vai para um, a regra para o outro, e nenhum dos dois fica certo. A memória é nativa, lida sozinha a cada sessão e não precisa de script.

## O que este cofre é, então

**Outra coisa.** Este cofre é grafo de projeto e de decisão: o que existe, como se liga, por que foi escolhido. Isso a memória não faz — ela guarda fatos soltos, não relações navegáveis.

A divisão:

| Vai para a memória | Vai para este cofre |
|---|---|
| Preferência sua, regra de como trabalhar, lição de um erro | Projeto, conceito de domínio, decisão com motivo, peça do sistema |

Lição aparece aqui como nota só quando ela explica uma **decisão de desenho** — e aí a nota aponta para a decisão, não substitui a memória.

## Ligações

[[Regra - Toda falha vira licao]] · [[Peca - Desenho do CerebroNB]] · [[Licao - D de dados read-only para o usuario]]
