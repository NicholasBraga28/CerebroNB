# Ciclo de trabalho

#peca

Seis passos, do pedido ao push. Era oito no Cérebro original — ver [[Peca - Desenho do CerebroNB]].

1. **Pedido** no chat. Dúvida que só você decide → skill `/decidir`, uma pergunta por vez, recomendada primeiro. **Este passo é Opus**; do 2 ao 6 é Sonnet — ver [[Decisao - D-08 Opus decide e Sonnet executa]].
2. **Classificação.** O coordenador escreve o enunciado e decide: *julgamento* (ele faz) ou *volume* (vai para o braçal).
3. **Execução.** Volume → [[Peca - Despachante bracal]] numa worktree. Julgamento → ele edita direto na worktree.
4. **Teste.** `testar.ps1`. Falhou, volta ao 3 com o erro na mão.
5. **Revisão.** [[Peca - Portao de revisao]] dispara sozinho: [[Agente - Subagente de contexto limpo]] ou `/code-review`. Achado só vale verificado.
6. **Commit** no ramo. Push só com o seu OK citando o hash. `ESTADO.md` reescrito.

## O que nunca muda de ordem

Quem implementa não julga ([[Decisao - D-05 Revisao por sessao limpa]]), e o passo 6 não acontece sem o 4 e o 5 — o portão não deixa.

## Primeiro despacho de um executor novo

Tarefa de leitura no [[Projeto - JAVA CP 1.2]], conferir o `meta.json` e o Fechamento, e só depois liberar escrita.

## Ligações

[[Regra - Tarefa cabe em cinco horas]] · [[Regra - Fan-out e excecao]] · [[Peca - Estado e pendencias]]
