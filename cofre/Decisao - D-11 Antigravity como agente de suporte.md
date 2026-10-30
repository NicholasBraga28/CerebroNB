# D-11 — Antigravity como agente de suporte do Claude

#decisao · 2026-10-30

## Contexto

- O braçal da [[Decisao - D-10 Bracal so com modelos escolhidos]] só recebeu despachos de teste. A cota do Claude Pro seguiu pagando leitura, rascunho e revisão.
- As revisões de contexto limpo de 26/10 sozinhas gastaram ~760 mil tokens dessa cota.
- O dono pediu, em 2026-10-30: o Antigravity entra em **cada tarefa, conforme a necessidade**, e não só no volume, para dar suporte ao Opus do Claude e poupar cota. Faz também a revisão de contexto limpo, com modelo menor se isso o fizer durar mais.

## Decisão

- **Nome:** agente de suporte, não braçal. No painel aparece "Agente suporte Antigravity". O arquivo da nota e as ligações dela não mudam.
- **Entra em toda tarefa, no passo 2 do ciclo.** O que não é decisão e gastaria cota do Claude vai para ele:
  - **leitura e resumo** de arquivo grande ou de muitos arquivos: ele lê, o Claude lê o resumo;
  - **rascunho** de código, teste ou texto, que o Claude confere;
  - **volume**, o braçal de antes;
  - **a revisão de contexto limpo** (`/atacar`), no lugar do subagente do Claude.
- **Fica com o Claude:**
  - decisão e desenho;
  - o diff final;
  - teste e qualquer comando, porque o terminal do `agy` é negado;
  - verificar cada achado da revisão;
  - o commit.
- **Modelo por papel**, todos pela assinatura Google:
  - rascunho e volume: `claude-opus-4-6-thinking`, o padrão do `bracal.ps1` e a escolha da D-10;
  - revisão, leitura e resumo: `claude-sonnet-4-6`, que rende mais na cota;
  - `gemini-3.8-flash-high`: só como segunda opinião de outra família de modelos;
  - nunca Flash nem GPT-OSS para rascunho de código, porque modelo fraco falha calado (o motivo da D-10).
- **Falha não muda:** saída diferente de 0, saída vazia ou executor que nem inicia devolve a tarefa ao Claude, e o registro vai para `aprendizado/bracal-falhas.jsonl`. Não se tenta outro modelo. Revisão que falha volta ao subagente Sonnet do Claude.
- **Revisão por gatilho, não por agenda.** O mod do Cérebro avisa:
  - `/atacar` a cada 4 commits da sessão ou com o contexto em 150 mil tokens;
  - `/fechar` com 300 mil tokens ou com a cota de 5 h em 85%.

## Muda na D-10

- Cai o "avaliado e adiado" do Antigravity como revisor auxiliar: o dono pediu.
- O "não troque de modelo" passa a valer por papel. O modelo de cada papel é o desta lista.

## Suposições até as primeiras rodadas reais

- ~~Quanto a cota Google aguenta com o Opus 4.6 não se sabe.~~ **Respondido em 2026-10-30:** pouco. Uma tarefa de ~50 arquivos, com 7 subagentes do `agy`, esgotou a cota em 5,7 min, com renovação em ~75 h ([[Licao - Cota do Antigravity acaba numa tarefa grande]]).
- Os limiares (4 commits, 150 mil e 300 mil tokens) são um chute; a revisão periódica ajusta com os números.
- Revisor sem terminal não executa o código e pode achar menos erro de execução que o subagente. Comparar nas primeiras revisões.

## Ligações

[[Decisao - D-10 Bracal so com modelos escolhidos]] · [[Agente - Antigravity bracal]] · [[Agente - Subagente de contexto limpo]] · [[Decisao - D-05 Revisao por sessao limpa]] · [[Decisao - D-08 Opus decide e Sonnet executa]] · [[Peca - Ciclo de trabalho]] · [[Regra - Contexto e dinheiro]]
