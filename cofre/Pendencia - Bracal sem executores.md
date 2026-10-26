# Braçal sem executores

#pendencia · resolvida em 2026-10-26

**Resolvida em 2026-10-26:** o braçal roda pelo **Antigravity CLI** (`agy`), com o **Claude Opus 4.6** fixo e a assinatura Google do dono ([[Decisao - D-10 Bracal so com modelos escolhidos]]).

- **Primeiro despacho só de leitura** (`execucoes/20261026-151746-agy-14808`): saiu 0, `limpo: true`, com Fechamento.
- **Falha vira aprendizado:** a falha e a resposta vazia (`sem-saida`) vão para `aprendizado/bracal-falhas.jsonl` e entram na revisão periódica; a tarefa volta para o coordenador.
- **Caminhos que ficaram de fora:**
  - o Gemini CLI, que não aceita mais conta pessoal;
  - o OmniRoute, instalado e parado: pelo OmniRoute, a Qoder não passa ferramentas e os modelos fortes da Zen são pagos.

## O que falta

Nada que bloqueie. Um cuidado:

- **Dono, recomendado:** acrescentar a regra do braçal em `permissions.allow` (ver "Resolver manualmente"). O primeiro despacho passou sem ela, mas o classificador já barrou antes um `-ExecutionPolicy Bypass` meu. A política do PowerShell aqui é `Restricted`.

## Por que o Cérebro precisa

O `CLAUDE.md` manda trabalho de volume para o braçal, para não gastar a cota do Claude Pro com o que não exige julgamento — é o motivo central da [[Decisao - D-01 Um plano Pro no lugar de quatro contas]] e da [[Decisao - D-02 OmniRoute fora do caminho critico]]. Sem executor, todo volume cai na cota do Claude. E o roteamento pelo histórico, que ficou do OpenJarvis na D-09, depende de rodadas do braçal para ter dado.

## Resolver manualmente

1. Se o login do Antigravity expirar: rode `agy` num terminal e escolha **Google OAuth**.
2. No `.claude/settings.json`, em `permissions.allow`, acrescente:
   `"Bash(powershell -NoProfile -ExecutionPolicy Bypass -File D:/CerebroNB/bracal.ps1:*)"`

## Como conferir

`execucoes/` ganha uma pasta com `meta.json` dizendo `saiu: 0` e `limpo: true` (não mexeu em nada), e o painel lateral mostra a rodada em "Execuções". Conferido em 2026-10-26: `execucoes/20261026-151746-agy-14808`.

## Ligações

[[Agente - Gemini Pro auxiliar]] · [[Agente - OmniRoute faixa bracal]]
