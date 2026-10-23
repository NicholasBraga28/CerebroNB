# Sandbox do Codex não roda tudo

#licao

**Erro:** confiar que o agente que implementou também validou.

**Causa:** o sandbox do Codex falha em `spawn` com `EPERM` — parte da suíte simplesmente não executa lá dentro, e o relatório volta dizendo que passou o que ele conseguiu rodar.

**Regra:** a bateria final é sempre de quem integra, nunca de quem implementou. Herdada do Cérebro original e mantida.

**Como conferir:** o `meta.json` da rodada diz o que rodou; se a contagem de testes não bate com a local, não rodou tudo.

No CerebroNB isso continua valendo para qualquer executor externo — ver [[Peca - Despachante bracal]] — com o ajuste de [[Regra - Contexto e dinheiro]]: a bateria é do coordenador, mas a saída chega filtrada.
