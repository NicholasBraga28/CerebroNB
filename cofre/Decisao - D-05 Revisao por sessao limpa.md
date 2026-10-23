# D-05 — Revisão por sessão limpa, não por fornecedor

#decisao · 2026-10-23

## Contexto

No Cérebro original, "quem implementa nunca julga" se apoiava em contas de fornecedores diferentes. Com [[Decisao - D-01 Um plano Pro no lugar de quatro contas]] e [[Decisao - D-03 Gemini auxilia e nunca decide]], isso deixou de existir.

## Decisão

O princípio se apoia em **contexto diferente**: um [[Agente - Subagente de contexto limpo]] com só o diff na mão, mais `/code-review`, e `ultra` quando o risco justificar.

## Motivo

`/atacar` rodando na mesma sessão que escreveu o código é fraco — mesmo contexto, mesmo ponto cego. Uma sessão que não lembra de ter escrito aquilo não herda a justificativa de quem escreveu.

## Honestidade sobre a perda

É **mais fraco** que duas famílias de modelo. Contexto zerado pega bastante coisa, e não pega o que o modelo erra por viés próprio. Essa é a parte que a troca de plano custou de verdade.

## Consequência

Achado só vale **verificado**: quem acusa não confirma. Um revisor falível e grátis ainda tem valor — ele aumenta a lista de candidatos, não a lista de verdades.

## Ligações

[[Peca - Portao de revisao]] · [[Peca - Ciclo de trabalho]] · [[Regra - Fan-out e excecao]]
