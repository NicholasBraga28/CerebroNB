# Duração da sessão divergente

#pendencia

O [[Projeto - Pausa frontend]] pede sessões de **30 minutos**. O `.env.example` do [[Projeto - Pausa backend]] vem com **20** em `SESSION_DURATION_MINUTES` e `SLOT_STEP_MINUTES`. Com valores diferentes, a API **recusa** a consulta de horários — não degrada, quebra.

## O que falta

Decidir onde a duração da sessão passa a morar, e aplicar:

| Saída | Custo | Efeito |
|---|---|---|
| `.env.example` já vir com 30 | uma linha | resolve o caso comum, não impede o erro |
| A API informar a duração ao front | mudança de rota | mata também o expediente fixo no `agenda.js` |
| O front ler a duração de `/business-rules` | expor a rota ao colaborador | mais correto, mais escopo |

Não decidi sozinho porque mexe em contrato de API, que está na coluna "para e espera" de [[Decisao - D-04 Reversivel e automatico]].

## Por que o Cérebro precisa

A Pausa é o projeto principal que o Cérebro cuida. Enquanto a duração vive em dois lugares, quem clona o repositório e segue o README sem ler o aviso em negrito monta um sistema que não abre a agenda — e o Cérebro carrega um defeito conhecido sem dono. É o caso de [[Licao - Valor de dominio em dois lugares]]: a causa já está entendida, falta só a sua escolha.

## Resolver manualmente

O caminho mais curto (a primeira saída):

1. Abra `projetos/reservas-massagem/backend/.env.example`.
2. Troque `SESSION_DURATION_MINUTES=20` e `SLOT_STEP_MINUTES=20` por `30`.
3. Tire o aviso "ajuste para 30" do `README.md`, que deixa de ser necessário.
4. Commite no repositório da Pausa.

Para a segunda ou a terceira saída, diga qual — é mudança de rota, melhor fazer pelo ciclo do Cérebro.

## Como conferir

Suba o backend com o `.env.example` sem editar e abra a agenda: os horários aparecem.

## Ligações

[[Conceito - Regras de negocio]] · [[Projeto - Pausa]]
