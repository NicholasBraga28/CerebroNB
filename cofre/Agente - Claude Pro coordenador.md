# Claude Pro — coordenador

#agente

O centro do CerebroNB. **Opus decide e desenha, Sonnet roda o ciclo** — ver [[Decisao - D-08 Opus decide e Sonnet executa]].

> Até 2026-10-23 esta nota dizia "Sonnet, não Opus — o Pro não libera Opus". Estava errado: o dono trocou para `claude-opus-5-5` e o turno rodou. A premissa caiu; a cautela com a cota, não.

## O que ele faz

Decide, escreve o enunciado, classifica julgamento × volume, revisa, integra, commita no ramo. **Não escreve volume.**

## O que ele não faz

- Não roda a suíte inteira no chat → [[Regra - Contexto e dinheiro]]
- Não abre vários subagentes ao mesmo tempo → [[Regra - Fan-out e excecao]]
- Não dá push → [[Regra - Push so com OK citando o hash]]

## A cota

Ordem de grandeza no Pro: dezenas de horas de Sonnet por semana, em janelas de 5 horas, e **bem menos** de Opus — quanto menos ainda não se sabe. **Bater o teto é rotina, não exceção** — daí [[Peca - Estado e pendencias]] e [[Regra - Tarefa cabe em cinco horas]].

O número real sai do `/usage` depois de alguns dias com a divisão Opus/Sonnet: ver [[Pendencia - O que o Claude Pro libera de modelo]].

## Válvula de escape

`/code-review ultra` quando precisar de várias lentes independentes de verdade. É cobrado à parte — pagar isso pontualmente é mais barato que assinar o Max por causa de duas ou três revisões por mês.

## Ligações

[[Decisao - D-01 Um plano Pro no lugar de quatro contas]] · [[Agente - Subagente de contexto limpo]] · [[Agente - Antigravity bracal]] · [[Peca - Desenho do CerebroNB]]
