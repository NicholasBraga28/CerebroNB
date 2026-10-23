# Toda falha vira lição

#regra · 2026-10-23

Toda vez que um erro é identificado — **falha do projeto ou falha minha** — o conhecimento novo é armazenado e anotado. Na hora, sem pedir autorização: o dono já autorizou.

## Os quatro campos

Nota sem os quatro não é lição, é desabafo.

| Campo | O que é |
|---|---|
| **Erro** | O sintoma observado, como ele apareceu |
| **Causa** | A raiz, não o sintoma |
| **Regra** | O que passa a valer de agora em diante |
| **Como conferir** | O comando ou a checagem que detecta a recaída |

> Se não dá para escrever a linha "como conferir", não era lição — era acidente. Erro trivial de digitação não vira nota.

## Quando

**No momento em que a causa é conhecida**, antes de seguir com o conserto. No fim da tarefa o detalhe da causa já se perdeu, e o que sobra é "deu erro, arrumei".

**Não espera o conserto.** Achado cuja causa já está entendida vira lição na hora, mesmo que a correção dependa de uma decisão que ainda não foi tomada. Achado sem causa — "isso aqui está estranho" — não é lição ainda; fica como pendência até alguém diagnosticar.

Lição e pendência são coisas diferentes e convivem:

| | O que é | Quando sai |
|---|---|---|
| **Lição** | Conhecimento: por que aconteceu e o que passa a valer | Nunca. Fica. |
| **Pendência** | Ação esperando alguém | Quando a ação é feita |

Uma lição que ainda tem conserto pendente aponta para a pendência, e vice-versa.

## Onde mora cada coisa

A divisão de [[Decisao - D-06 Memoria nativa no lugar do cofre de licoes]] continua valendo — a regra não cria um terceiro lugar. O critério é **sobre o que** é a lição, não quem errou:

| A lição é sobre… | Vai para |
|---|---|
| Como eu trabalho: falha minha, limite de ferramenta, preferência sua | **Memória** nativa |
| Um projeto: bug, arquitetura, dívida, armadilha do repositório | **Este cofre**, nota `Licao - ...` |
| As duas coisas | Memória **e** nota, com a nota apontando para a decisão que explica |
| Qualquer uma que bloqueia algo agora | Acrescenta linha no **`ESTADO.md`** |

> Por que o critério mudou de "sempre na memória" para este: lição de projeto que já está escrita no README do próprio repositório não vira fato de memória — duplicar o que o repositório registra é o que apodrece. A memória guarda o que não está em lugar nenhum; o cofre guarda o que liga projeto a decisão.

## Por que é regra e não boa intenção

Um erro que não vira regra volta. No Cérebro original o cofre de lições era consultado **antes de cada despacho**, e era isso que impedia repetir estrago. A parte nova aqui é "falha minha conta igual": erro de execução do coordenador entra no mesmo fluxo que bug de projeto.

Prova do mesmo dia: [[Licao - Heredoc longo quebra no Bash]] e [[Licao - D de dados read-only para o usuario]] — as duas são falhas da sessão, não do código do Nicholas.

E a aplicação retroativa, que é o outro lado: [[Licao - Valor de dominio em dois lugares]] e [[Licao - Placeholder de template vai pra producao]] vieram de achados do GitHub cujo conserto ainda não foi decidido. O conhecimento foi registrado assim mesmo.

## Ligações

[[Peca - Ciclo de trabalho]] · [[Peca - Estado e pendencias]] · [[Peca - Portao de revisao]]
