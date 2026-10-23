# Estado e pendências

#peca

`ESTADO.md` — **um** arquivo sobrescrito, não um por dia como no Cérebro original.

## O que guarda

- Onde a tarefa está
- O que já foi validado
- O hash do último commit
- O que falta
- **Pendências** — o que espera uma decisão sua
- **Suposições** — o que ele decidiu sozinho e você pode derrubar

## Por que subiu de importância

No Max 20x, bater o teto é raro e o arquivo de estado é conforto. **No Pro é rotina**, então ele deixa de ser conforto e passa a ser infraestrutura: é o que faz a retomada custar uma leitura em vez de uma reconstrução.

Quem escreve é o [[Peca - Portao de revisao]], nos gatilhos `Stop` e `PreCompact`. Por hook, não por boa vontade do modelo.

## A coluna que devolve tempo

*Suposições* é o que permite ao Cérebro não parar quando você não está. Dúvida não-bloqueante vira linha registrada e ele segue pelo caminho padrão; você revisa a lista depois, não a decisão no meio. Ver [[Decisao - D-04 Reversivel e automatico]].

Teto: mais de 5 linhas em Suposições vira item de Pendências.

> É o [[Conceito - Paridade de informacao]] virado para você: saber o que o coordenador sabe sem ter que perguntar.
