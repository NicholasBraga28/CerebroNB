# Nunca git add -A

#regra

Commit só dos arquivos da rodada, nomeados. `git add -A` e `git add .` são barrados pelo [[Peca - Travas no harness]].

## Por que

`add -A` commita o que você não olhou: um `.env` que apareceu, um dump que o teste gerou, um arquivo de outro agente trabalhando na mesma árvore. O estrago não é o commit — é o push depois, e o segredo no histórico, que não sai com um `revert`.

É a trava mais chata e a que mais evitou estrago no Cérebro original.

## Ligações

[[Regra - Nenhum agente le credencial]] · [[Regra - Push so com OK citando o hash]]
