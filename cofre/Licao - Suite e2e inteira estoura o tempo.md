# Suíte e2e inteira estoura o tempo

#licao

**Erro:** mandar o executor externo rodar a suíte e2e completa.

**Causa:** no Cérebro original, o Cursor estourava os 60 minutos de rodada. A suíte e2e do [[Projeto - Pausa backend]] sobe PostgreSQL em Docker na porta 5433 — não é teste rápido.

**Regra:** rodadas curtas; **e2e só da parte tocada**. A suíte completa é do coordenador, fora da rodada do executor.

**Como conferir:** se o enunciado diz "rode os testes" sem recortar, está errado. O enunciado nomeia os arquivos de teste.

Ligado a [[Regra - Contexto e dinheiro]] e a [[Licao - Sandbox do Codex nao roda tudo]] — as duas apontam para a mesma conclusão: validação é do integrador.
