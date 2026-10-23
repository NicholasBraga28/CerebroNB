# Gancho só vale na pasta onde a sessão abre

#licao · 2026-10-23

Achada ao desenhar a revisão periódica, que depende das transcrições salvas. Falha minha — [[Regra - Toda falha vira licao]].

**Erro:** os ganchos e as travas do CerebroNB **nunca rodaram**. A pasta `conversas/`, que o `backup-conversa.ps1` cria no primeiro `PreCompact` ou `SessionEnd`, não existe — embora várias sessões tenham trabalhado no CerebroNB no mesmo dia, inclusive uma que terminou. O mesmo vale para o [[Peca - Portao de revisao]] e o `permissions.deny` de [[Peca - Travas no harness]]: nenhuma sessão esteve protegida por eles.

**Causa:** o Claude Code lê o `.claude/settings.json` da **pasta onde a sessão abre**. Todas as sessões abriram em `D:\CerebroNB`, a pasta original. Os arquivos foram para `C:\Users\nicho\Claude\cerebronb` por causa de [[Licao - D de dados read-only para o usuario]] — a mudança levou os arquivos e não levou as sessões. Eu testei o portão e o pre-push isolados, com entrada simulada, e dei como instalados; não conferi se o harness de fato os chamava.

**Regra:**

- Sessão que trabalha no CerebroNB abre na pasta onde está o `.claude/settings.json`. Mudar o projeto de lugar é mudar onde as sessões abrem.
- Gancho instalado só conta como instalado depois de **disparar uma vez de verdade**, com evidência: o arquivo que ele cria, a linha que ele escreve, o bloqueio que ele faz. Teste isolado prova a lógica, não a ligação.

**Como conferir:**

- Depois que uma sessão termina, `conversas/` tem um `.jsonl` novo.
- Deixe um arquivo não commitado num repositório e tente encerrar o turno: o portão tem que bloquear com `PORTAO (1 de 2)`.
- No app, a pasta da sessão aparece no topo; tem que ser a do CerebroNB.

**Correção da revisão de 2026-10-23 (nível auto):** não são só os ganchos. O Claude Code também lê o `CLAUDE.md` e as skills de `.claude/skills/` da pasta onde a sessão abre — então, em `D:\CerebroNB`, as regras do CerebroNB e as skills `/decidir`, `/atacar`, `/bracal` e `/revisar` também não existem. Evidência: a sessão `991e5039`, aberta em `D:\CerebroNB`, carrega só as instruções globais e não lista nenhuma dessas skills. **Na prática, o CerebroNB inteiro ainda não está ligado.** Como conferir: a lista de skills no começo da sessão tem que mostrar `decidir`.

A **memória** também depende da pasta: o Claude Code a guarda em `~/.claude/projects/<pasta-da-sessão>/memory/`. Hoje ela está em `D--CerebroNB`; uma sessão aberta em `C:\Users\nicho\Claude\cerebronb` procuraria em `C--Users-nicho-Claude-cerebronb`, que não existe, e começaria sem memória. Mudar onde as sessões abrem exige levar a memória junto.

**Estado:** as transcrições de hoje existem, mas só no lugar nativo do Claude Code (`~/.claude/projects/D--CerebroNB/`, 3 arquivos, 17 MB) — não na cópia durável. Ver [[Pendencia - Permissao de escrita no D]], que resolve as duas coisas de uma vez se as sessões passarem a abrir no `D:` com escrita liberada.

## Ligações

[[Peca - Travas no harness]] · [[Peca - Estado e pendencias]] · [[Decisao - D-07 Travas no harness e nao em script]]
