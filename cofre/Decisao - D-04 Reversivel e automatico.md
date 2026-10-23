# D-04 — Reversível é automático, irreversível espera

#decisao · 2026-10-23

## Contexto

O dono pediu que a maior parte do processo — atacar, ativar skills e agentes — fosse **decisão automática do Cérebro**, para o caso de ele não poder verificar.

## Decisão

Uma regra gera todos os casos:

> **Reversível é automático. Irreversível espera.**

Commit num ramo descartável é reversível, então é automático. Push não é.

## A tabela

| Faz sozinho | Registra e segue | Para e espera |
|---|---|---|
| Rodar testes, atacar o próprio diff, revisar em contexto limpo, mandar volume pro braçal, criar worktree, **commitar no ramo**, atualizar o estado, subagente de leitura | Escolha de abordagem com duas saídas razoáveis, nome e estrutura, dependência pequena, TODO não-crítico → vira linha em *Suposições* | Push, produção, pagamento, apagar dado, tocar `.env`/credencial, dependência grande, mudar contrato de API |

## O que muda de fato

A coluna do meio. Antes o Cérebro **parava** quando tinha dúvida — e parar, com o dono ausente, é desperdício. Agora dúvida não-bloqueante vira linha registrada e ele segue pelo caminho padrão. Você revisa a lista depois, não a decisão no meio.

## Como isso é imposto

Não por instrução, por hook: [[Peca - Portao de revisao]]. Instrução dá para esquecer num turno longo.

## Consequência

Nenhum arquivo novo. A autonomia **move regra para onde o harness obriga** — ver [[Decisao - D-07 Travas no harness e nao em script]].

## Ligações

[[Peca - Estado e pendencias]] · [[Regra - Push so com OK citando o hash]]
