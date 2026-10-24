# PowerShell 5.1

#tecnica

O Windows PowerShell desta máquina — não o 7. Todos os ganchos do Cérebro rodam nele.

## Onde usei

| Projeto | Versão | Para quê |
|---|---|---|
| [[Projeto - CerebroNB]] | 5.1 | portão, braçal, testar, backup, gerador do painel |
| [[Projeto - Video smartphone Unreal]] | 5.1 | texturas, quadros do vídeo, render, folha de contato |

## O que aprendi

- `.ps1` é **só ASCII**: sem BOM, o 5.1 lê o arquivo como ANSI. Ver [[Licao - ps1 sem BOM vira ANSI no PowerShell 5]].
- Nada de `2>$null` em executável nativo: vira erro terminante. Ver [[Licao - stderr nativo mata o script no PowerShell 5]].
- `.ToArray()`, nunca `@($lista)` em lista genérica. Ver [[Licao - Lista generica estoura no PowerShell 5]].
- `bash` solto no `PATH` cai no WSL. Ver [[Licao - PowerShell acha o bash do WSL primeiro]].

## Ligações

[[Tecnica - Python]] · [[Tecnica - Claude Code]]
