# Duração da sessão divergente

#pendencia

**O problema:** o [[Projeto - Pausa frontend]] pede sessões de **30 minutos**. O `.env.example` do [[Projeto - Pausa backend]] vem com **20** em `SESSION_DURATION_MINUTES` e `SLOT_STEP_MINUTES`. Com outro valor, a API **recusa** a consulta de horários — não degrada, quebra.

Hoje isso está documentado como instrução manual no README: "ajuste para 30". Instrução de README é a forma mais fraca de invariante.

**Espera:** sua decisão de onde a duração passa a morar.

| Saída | Custo | Efeito |
|---|---|---|
| `.env.example` já vir com 30 | uma linha | resolve o caso comum, não impede o erro |
| A API informar a duração ao front | mudança de rota | mata também o expediente fixo no `agenda.js` |
| O front ler a duração de `/business-rules` | precisa expor a rota ao colaborador | mais correto, mais escopo |

**Por que não decidi sozinho:** mexe em contrato de API, que está na coluna "para e espera" de [[Decisao - D-04 Reversivel e automatico]].

Ver [[Conceito - Regras de negocio]].

**Lição registrada:** [[Licao - Valor de dominio em dois lugares]] — a causa já está entendida; o que falta é a sua decisão de conserto.
