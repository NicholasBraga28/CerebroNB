# Estado

Reescrito pelos ganchos `Stop` e `PreCompact`. Um arquivo, sobrescrito — não um por dia.

**Atualizado:** 2026-10-23 · **Tarefa:** montar o CerebroNB

## Onde está

Cofre Obsidian pronto (48 notas) e os arquivos do coordenador criados em `C:\Users\nicho\Claude\cerebronb\`.

## Já validado

- Cofre: 48 notas, 247 ligações, nenhuma quebrada
- Regra de lição aprendida gravada na memória e no cofre, com os achados do GitHub aplicados retroativamente

## Falta

- Instalar o `hooks/pre-push` nos repositórios que o Cérebro for tocar
- Trocar `$Destino` no `backup-conversa.ps1` pelo caminho do Drive
- Primeiro despacho de leitura pelo `bracal.ps1` num repositório de brinquedo, antes de liberar escrita

## Último commit

O cerebronb é repositório git local desde 2026-10-23, sem remoto — `git log -1` mostra o último. Primeiro: `5f5c7c9`, estado inicial.

## Pendências

- **Permissão de escrita no `D:`** — `icacls "D:\CerebroNB" /grant "pcdonich0\nicho:(OI)(CI)F"` em PowerShell elevado. Até lá tudo mora no `C:`, que tem 18 GB livres.
- **Quanto de Opus o Pro libera** — meio resolvida: o Opus está liberado (turno rodou em `claude-opus-5-5`), falta o teto. Rodar `/usage` depois de alguns dias com a divisão da D-08.
- **Duração da sessão divergente** na Pausa — decisão de onde o valor passa a morar.
- **Links de exemplo** no README do perfil — faltam os links de verdade.
- **Sessões fora da pasta do CerebroNB** — todas abrem em `D:\CerebroNB` e por isso não carregam o `CLAUDE.md`, as skills (`/decidir`, `/atacar`, `/bracal`, `/revisar`) nem as travas do cerebronb: portão, `permissions.deny` e backup de conversa nunca dispararam. Abrir as próximas em `C:\Users\nicho\Claude\cerebronb` **levando a memória junto** (ela mora na pasta com o nome de onde a sessão abre), ou rodar o `icacls` e mover o cerebronb para o `D:`. *(revisão de 2026-10-23, nível auto)*
- **Revisão de 2026-10-23:** 2 propostas esperando você em `revisoes/2026-10-23.md`, mais 2 achados que só você resolve.

## Suposições

- O `bracal.ps1` chama `gemini` e `omniroute` pelo nome no `PATH`. Se os executáveis tiverem outro nome, ajustar a tabela `$Comandos`.
- Os padrões de `permissions.deny` no `settings.json` seguem a sintaxe do Claude Code atual; confirmar no primeiro uso real que o `git push` é mesmo barrado.
- `"model": "sonnet"` no `settings.json` usa o apelido, não o ID completo, para acompanhar a versão atual do Sonnet. Confirmar na primeira sessão nova que ela abre em Sonnet.
