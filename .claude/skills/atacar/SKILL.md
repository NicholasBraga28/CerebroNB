---
name: atacar
description: Tenta refutar o que acabou de ser feito — um diff, um desenho, uma decisão. Lança um subagente de contexto limpo que só recebe o material, sem a justificativa de quem produziu. Use antes de commitar algo não trivial, quando o portão do Stop pedir, ou para atacar uma ideia fora do ciclo.
---

# Atacar

Quem implementa não julga. Esta skill existe para que o julgamento não venha de quem tem o viés de ter escrito.

## Como rodar

**Subagente de contexto limpo**, não a própria sessão. Ele recebe só o material — o diff, o trecho, a proposta — e **não** recebe por que foi feito assim. A justificativa é exatamente o que contamina a revisão.

Um subagente por vez: fan-out é exceção, e esta é a exceção que vale.

## O que o atacante procura, nesta ordem

1. **Erro de correção** — entrada que quebra, caso de borda, estado concorrente, erro engolido.
2. **Perda de dado** — o que não volta depois de acontecer.
3. **Fronteira de confiança** — validação que falta onde entra coisa de fora, credencial que vaza, permissão ampla demais.
4. **Acessibilidade e regra de negócio** — o que foi simplificado para o diff caber.
5. **Contradição com o registro** — faz diferente do que `cofre/Decisao - ...` decidiu, sem dizer que está mudando a decisão.

Não é revisão de estilo. Se o achado é gosto, não é achado.

## A regra que dá valor ao resultado

**Achado só vale verificado.** Quem acusa não confirma: cada achado vai para um verificador que tenta **refutá-lo**, e o que sobra é o que você relata. Um revisor falível aumenta a lista de candidatos, não a lista de verdades.

Relate: o que sobrou, por que sobrou, e o caso concreto que falha. Achado sem caso concreto que falha é palpite.

## Quando não precisa desta skill

O portão do `Stop` já dispara a revisão sozinho no fim do turno. Use `/atacar` para atacar algo **fora** do ciclo: uma ideia, um desenho, uma decisão antiga.

## Achou erro de verdade?

Vira lição, na hora — erro, causa, regra, como conferir. Regra do CerebroNB, no `CLAUDE.md`.
