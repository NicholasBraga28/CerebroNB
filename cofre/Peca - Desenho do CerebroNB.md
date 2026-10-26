# Desenho do CerebroNB

#peca

O Cérebro reduzido ao que se sustenta num [[Agente - Claude Pro coordenador]]: **7 arquivos e 3 skills**, no lugar das cerca de 30 peças do Cérebro original.

A espinha não é arquivo: o coordenador é uma sessão do Claude Code em `D:\CerebroNB`; worktrees, memória e subagentes são nativos.

## Os 7 arquivos

| Arquivo | Por que existe |
|---|---|
| `CLAUDE.md` | As regras duras, lidas em toda sessão. Custo zero por execução. O mais importante do projeto. |
| `.claude/settings.json` | Hooks e permissões — ver [[Peca - Travas no harness]] e [[Peca - Portao de revisao]] |
| `.git/hooks/pre-push` | Mecanismo, não política. Ver [[Regra - Push so com OK citando o hash]] |
| `bracal.ps1` | Ver [[Peca - Despachante bracal]] |
| `testar.ps1` | Roda a suíte na worktree e imprime só o que falhou. Existe por causa de [[Regra - Contexto e dinheiro]] |
| `backup-conversa.ps1` | Copia a conversa no fim de cada turno (`Stop`, um espelho por sessão) e tira foto no `PreCompact` e no `SessionEnd` — ver [[Licao - Gancho preso a evento que nao acontece]] |
| `ESTADO.md` | Ver [[Peca - Estado e pendencias]] |

Mais `.gitignore`. A memória fica nativa, em `~/.claude/projects/.../memory/` — ver [[Decisao - D-06 Memoria nativa no lugar do cofre de licoes]].

## O que não existe mais

`rodar.ps1`, `claude2.ps1`, `cursor-247.ps1`, `cursor-wsl/`, `contas/`, `painel-servidor.py` + `painel/` + `jogo/`, `modos/` com os 11 modos, `ponte-voz/` + `jarvis.html`, `contexto.ps1`, `lote.ps1`, `notebooklm-pacote.ps1`, `modo-jogo.ps1`, `limpa-ram-pausa.ps1`, `jarvis-claude2.ps1`, `execucoes-pedidos/`, `arquivo-ferramentas/`.

Três saíram porque o nativo já faz: `custo.ps1` → `/usage`, `licoes.ps1` + cofre de lições → memória, `gemini-revisar.ps1` → absorvido pelo `bracal.ps1`.

O painel antigo — cartões de pendência por pessoa, servidor em Python — saiu. O [[Peca - Painel]] que existe hoje é outra coisa: visualização do cofre e das tarefas, sem estado próprio.

Depois do desenho fechado entrou a [[Peca - Revisao periodica]] (`revisar.py` + `/revisar`), que tira do OpenJarvis a ideia de o Cérebro editar a si mesmo por nível de risco — ver [[Decisao - D-09 Revisao periodica com niveis de risco]].

## Ligações

[[Peca - Ciclo de trabalho]] · [[Peca - Skills do Cerebro]] · [[Decisao - D-01 Um plano Pro no lugar de quatro contas]]
