# Git

#tecnica

Controle de versão.

## Onde usei

| Projeto | Versão | Para quê |
|---|---|---|
| [[Projeto - CerebroNB]] | — | repositório local, sem remoto, para tornar o nível `auto` reversível |
| [[Projeto - Pausa]] | — | repositório no GitHub, com CI |

## O que aprendi

- O `pre-push` que exige o hash é o mecanismo que a permissão não é. Ver [[Licao - Permissao por prefixo nao pega toda grafia do comando]] e [[Regra - Push so com OK citando o hash]].
- `.gitattributes` com `eol=lf`: com `core.autocrlf` ligado, o checkout vira CRLF e um hook `#!/bin/sh` deixa de rodar.
- Commit só dos arquivos da rodada, nomeados. Ver [[Regra - Nunca git add -A]].

## Ligações

[[Tecnica - Claude Code]]
