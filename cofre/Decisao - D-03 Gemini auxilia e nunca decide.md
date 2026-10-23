# D-03 — Gemini auxilia e nunca decide

#decisao · 2026-10-23

## Decisão

O [[Agente - Gemini Pro auxiliar]] auxilia, **inclusive em código**, mas nunca tem a última palavra. O que ele produz entra como insumo, passa pelo coordenador e não vai direto para commit.

## Motivo

Dono do CerebroNB: *"o gemini não é eficiente pra código, ele auxiliará apenas mas teremos que manter com cuidado"*. É julgamento de quem usou — não se discute, se implementa.

## Consequência que dói

Sem executor barato de código, **todo código nasce e morre na cota do Claude Pro**. Tarefa por vez, diff curto, sem fan-out.

E perde-se a segunda lente de código por fornecedor. A resposta é [[Decisao - D-05 Revisao por sessao limpa]].

## Onde ele rende de verdade

Tudo que não é código: ler e resumir material grande, redigir o enunciado antes de gastar Claude nele, documentação, lições, pré-mortem e red team em prosa, caçar documentação. No Cérebro original isso queimava o coordenador.

## Ajuste técnico

Por **login da conta Google**, não por chave de API — chave é token medido, fora do plano que você já paga.

## Ligações

[[Peca - Despachante bracal]] · [[Decisao - D-01 Um plano Pro no lugar de quatro contas]]
