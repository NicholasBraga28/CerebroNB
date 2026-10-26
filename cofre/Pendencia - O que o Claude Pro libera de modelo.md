# O que o Claude Pro libera de modelo

#pendencia

Meio resolvida em 2026-10-23: **o Pro libera Opus** — o dono trocou para `claude-opus-5-5` e o turno rodou. A premissa "sem Opus, Sonnet coordena tudo" estava errada e foi trocada pela [[Decisao - D-08 Opus decide e Sonnet executa]].

## O que falta

Saber **quanto**: o teto semanal de Opus e de Sonnet no seu plano. Opus gasta a cota bem mais rápido, e o número não está registrado em lugar nenhum — de memória não serve, os tetos já mudaram mais de uma vez.

## Por que o Cérebro precisa

A divisão da D-08 (Opus decide, Sonnet executa) existe por causa do custo, mas hoje ela é feita no escuro. Com o número:

- dá para saber se o revisor do [[Peca - Portao de revisao]] pode subir para Opus nos diffs de risco;
- dá para saber se o subagente de desenho com você ausente pode ser o padrão ou tem de ser exceção;
- a [[Regra - Tarefa cabe em cinco horas]] ganha um número de verdade no lugar de "ordem de grandeza".

## Resolver manualmente

1. Numa sessão do Claude, digite `/usage`.
2. Anote quanto da semana já foi usado e qual é o limite, para Opus e para Sonnet.
3. Repita depois de alguns dias de uso normal, para ver o ritmo.
4. Cole os números na conversa: eu registro aqui e ajusto a D-08.

## Como conferir

Esta nota passa a ter os tetos com data, e a D-08 e a regra das cinco horas citam esses números.

## Ligações

[[Agente - Claude Pro coordenador]] · [[Peca - Ciclo de trabalho]]
