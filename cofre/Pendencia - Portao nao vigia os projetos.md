# Portão não vigia os projetos

#pendencia

O [[Peca - Portao de revisao]] confere só o git do Cérebro. Mudança sem commit dentro de `projetos/<nome>` termina o turno sem cobrança.

## O que falta

Uma decisão sua sobre o alcance do portão, em duas partes:

1. Ele passa a cobrar commit também nos projetos que o turno tocou, ou continua só no Cérebro.
2. Ele passa a cobrar **só o que a própria sessão mexeu** — hoje cobra o repositório inteiro, e uma sessão trava a outra (ver [[Licao - Portao cobra a sessao errada]]). O mod `cerebro` já grava os arquivos de cada turno; o portão pode ler isso.

## Por que o Cérebro precisa

O fecho de rodada de um projeto — técnica nova vira nota, erro vira lição, commit dos arquivos da rodada — hoje depende só de disciplina. O portão existe justamente para trocar disciplina por mecanismo ([[Decisao - D-07 Travas no harness e nao em script]]). O custo do outro lado: cobrar em todo projeto pode travar o fim de turno quando você deixa trabalho em andamento de propósito. Mexer no portão é mexer em trava, por isso a decisão é sua.

## Resolver manualmente

1. Decida: cobrar nos projetos, ou não.
2. Se sim, peça ao Claude para estender o `portao.ps1`: conferir também os repositórios dos arquivos que o turno tocou, com o mesmo teto de duas tentativas.
3. Se não, diga — esta pendência sai e a regra fica registrada no `CLAUDE.md` como está.

## Como conferir

Com o portão estendido: deixe um arquivo sem commit em `projetos/reservas-massagem` e encerre um turno — tem de aparecer `PORTAO (1 de 2)` citando o projeto.

## Ligações

[[Peca - Travas no harness]] · [[Regra - Nunca git add -A]]
