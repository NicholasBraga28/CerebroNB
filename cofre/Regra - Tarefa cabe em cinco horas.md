# Tarefa cabe em cinco horas

#regra

Toda tarefa tem que caber numa janela de 5 horas, ou ser cortada em pedaços que caibam.

> Se não cabe, o enunciado está grande demais — não o modelo pequeno demais.

## Por que é regra e não conselho

A janela do Pro é o limite físico do ciclo. Uma tarefa que não cabe não "demora mais": ela **para no meio**, e o que sobra é um diff pela metade numa worktree, sem teste e sem revisão.

## Os números (2026-10-26)

- A janela de 5 horas é uma só para Opus e Sonnet, e para o Claude e o Claude Code. A Anthropic não publica o teto dela em horas ou tokens; só o percentual (`/usage`).
- A semana comporta **pelo menos 7 janelas cheias**, por medição: uma janela a 87% deixou a semana em 12%. Quem para o trabalho no dia é a janela, não a semana.
- Com a janela em **85%**, nenhum passo novo começa: o contexto vai para o `RETOMAR.md` e o `ESTADO.md` (regra da cota no `CLAUDE.md`).

Fonte e detalhes: [[Pendencia - O que o Claude Pro libera de modelo]].

## O que a torna sobrevivível

[[Peca - Estado e pendencias]] — por isso o `ESTADO.md` deixou de ser conforto e passou a ser infraestrutura. E o teto de duas tentativas do [[Peca - Portao de revisao]], que impede o laço de consumir a janela sozinho.

## Ligações

[[Regra - Contexto e dinheiro]] · [[Regra - Fan-out e excecao]] · [[Agente - Claude Pro coordenador]]
