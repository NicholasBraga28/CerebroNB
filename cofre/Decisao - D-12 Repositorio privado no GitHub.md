# D-12 — O Cérebro num repositório privado do GitHub

#decisao · 2026-10-30

## Contexto

Até aqui o CerebroNB era um repositório git só local, sem remoto. O dono pediu, em 2026-10-30, um repositório **privado** no GitHub, com um README bem documentado e sempre em dia, e commits **sem a marca de que foram feitos pelo Claude**.

## Decisão

- **Repositório:** `NicholasBraga28/CerebroNB`, privado. O `README.md` é a porta de entrada; o `LEIAME.md` continua como resumo interno.
- **Histórico reescrito antes do primeiro envio.** Os 38 commits tinham a linha `Co-Authored-By: Claude`. Ela saiu de todos com `git filter-branch --msg-filter`, sem mudar conteúdo nem mensagem; a árvore final ficou idêntica. As notas que citavam hash passaram a citar o novo. O histórico antigo fica em `refs/backup/antes-do-github`, só na máquina.
- **Commits daqui em diante:** sem linha de coautoria nem menção ao Claude. Assunto curto no formato `area: o que mudou`; corpo explicando o porquê quando não for óbvio.
- **Envio a cada 10 commits.** O Claude segue commitando a cada rodada. Quando houver 10 commits à frente do `origin/main`, ele passa ao dono o comando com o hash, e o dono roda no terminal: `CEREBRO_OK=<hash> git push`.
- **A trava do push não muda.** O `git push` segue negado ao agente (`permissions.deny`) e o `pre-push` só deixa passar com o hash citado ([[Regra - Push so com OK citando o hash]]).

## O que não sobe

O `.gitignore` deixa de fora as conversas, as execuções do agente de suporte, o aprendizado, o estado ao vivo do painel e os projetos, que têm git próprio. A memória do Claude mora fora da pasta. Antes do primeiro envio, os 151 arquivos versionados e o histórico inteiro foram varridos atrás de chave, token e senha: nada encontrado.

## Ligações

[[Regra - Push so com OK citando o hash]] · [[Peca - Travas no harness]] · [[Decisao - D-04 Reversivel e automatico]] · [[Decisao - D-07 Travas no harness e nao em script]]
