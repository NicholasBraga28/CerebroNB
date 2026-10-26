# Estado

Reescrito pelos ganchos `Stop` e `PreCompact`. Um arquivo, sobrescrito — não um por dia.

**Atualizado:** 2026-10-24 · **Tarefa:** mover o CerebroNB para o D:

## Onde está

O CerebroNB inteiro mora em `D:\CerebroNB` desde 2026-10-24: regras, travas, skills, scripts, cofre, painel, revisões, mod e o histórico do git. A cópia do `C:` foi apagada depois de conferida.

## Já validado

- Mudança para o `D:`: 603 arquivos copiados, conteúdo idêntico por hash, `git fsck` limpo, mesmo HEAD e mesmo `git status`
- Regras globais vindo do Cérebro: numa sessão nova, sem abrir arquivo, o modelo respondeu o caminho de `_paralelos` em `D:\CerebroNB\projetos`, os exemplos `site-portfolio` e `planilha-financas` e o índice `projetos\INDICE.md` — tudo só existe em `regras-globais.md`, então o import do `~/.claude/CLAUDE.md` funciona. A mesma sessão listou as skills `projeto` e `decidir`.
- Travas testadas de verdade: `git push` e leitura de `.env` barrados pela permissão; `git -C <pasta> push`, que escapava dela, barrado pelo `pre-push` contra um remoto descartável (ver `Licao - Permissao por prefixo nao pega toda grafia do comando`)
- Infraestrutura da revisão revisada em contexto limpo e corrigida: o `revisar.py` acha as transcrições em `~/.claude/projects/D--CerebroNB` (antes achava zero), guarda repetição e reenvio de verdade, e o `--marcar` só marca a hora de uma geração de sinais. Autoteste cobre os casos novos.

- Cofre: 48 notas, 247 ligações, nenhuma quebrada
- Regra de lição aprendida gravada na memória e no cofre, com os achados do GitHub aplicados retroativamente

## Falta

- Instalar o `hooks/pre-push` nos repositórios dos projetos — o do próprio Cérebro já tem, instalado e testado em 2026-10-24
- Trocar `$Destino` no `backup-conversa.ps1` pelo caminho do Drive
- Instalar o Gemini CLI e o OmniRoute — sem eles o `bracal.ps1` não tem quem chamar
- Primeiro despacho de leitura pelo `bracal.ps1` num repositório de brinquedo, antes de liberar escrita

## Último commit

O cerebronb é repositório git local desde 2026-10-23, sem remoto — `git log -1` mostra o último. Primeiro: `5f5c7c9`, estado inicial.

## Pendências

- **Quanto de Opus o Pro libera** — meio resolvida: o Opus está liberado (turno rodou em `claude-opus-5-5`), falta o teto. Rodar `/usage` depois de alguns dias com a divisão da D-08.
- **Duração da sessão divergente** na Pausa — decisão de onde o valor passa a morar.
- **Links de exemplo** no README do perfil — faltam os links de verdade.
- **Backup de conversa nunca roda sozinho** — diagnosticado em 2026-10-26: ele está preso ao `PreCompact` (nenhuma sessão foi compactada) e ao `SessionEnd` (sessão do app não termina, é retomada). O script funciona; o gatilho é que não acontece. Conserto proposto: rodar também no `Stop`, guardando uma cópia por sessão. Espera seu OK porque mexe nos ganchos do `settings.json`. Ver `cofre/Licao - Gancho preso a evento que nao acontece.md`.
- **Portão não vigia os projetos** — ele confere só o git do Cérebro; mudança sem commit dentro de `projetos/<nome>` passa sem cobrança. Estender o portão é mexer em trava: decisão sua.
- **Revisão de 2026-10-23:** em `revisoes/2026-10-23.md`. Proposta 1 adiada por você (poupar contexto). O achado A foi resolvido pela mudança para o `D:`, então a proposta 2 (memória sob git) já pode andar; o achado B (gancho `PostToolUse`) só você decide. Para retomar, ver `RETOMAR.md`.

## Suposições

- O `bracal.ps1` chama `gemini` e `omniroute` pelo nome no `PATH`. Se os executáveis tiverem outro nome, ajustar a tabela `$Comandos`.
- `"model": "sonnet"` no `settings.json` usa o apelido, não o ID completo, para acompanhar a versão atual do Sonnet. Confirmar na primeira sessão nova que ela abre em Sonnet.

## Registro do portão

O `portao.ps1` anexa aqui, no fim do arquivo, uma linha cada vez que desiste depois de duas tentativas. Esta seção existe para essas linhas não caírem em Suposições.
