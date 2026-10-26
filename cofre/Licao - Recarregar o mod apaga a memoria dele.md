# Recarregar o mod apaga a memória dele

#licao · 2026-10-26

**Erro:** o painel mostrou um cartão "sem sinal" para um turno da sessão principal que tinha terminado bem e estava commitado (`fb27918`). Logo depois, o arquivo da sessão apareceu com o histórico vazio. O título do cartão era a etiqueta crua `<agent-message from=…>` da mensagem do subagente que abriu o turno.

**Causa:** no meio desse turno, o `claude plugin update` reinstalou o mod `cerebro`. O mod recarregou com o estado em memória zerado (`s` em `vivo.ts`), e o fim do turno aberto nunca foi gravado: o arquivo ficou em "trabalhando" até o painel desistir dele. O mod grava `painel/vivo/atividade/<sessão>.json`, mas não relê esse arquivo quando inicia. O título, por sua vez, só limpa os blocos `system-reminder`, não a etiqueta de mensagem de subagente.

**Regra:**

- Estado que precisa sobreviver a recarga é relido do arquivo ao iniciar, não só gravado.
- Turno que estava aberto na recarga fecha como interrompido, em vez de ficar sem sinal.
- Enquanto isso não muda, reinstale o mod no fim do turno, não no meio.

**Como conferir:** reinstale o mod no meio de um turno. O histórico tem de continuar no arquivo, e o turno aberto tem de aparecer fechado como interrompido, não como "sem sinal".

## Ligações

[[Peca - Painel]] · [[Licao - Julgamento do turno olhava a ferramenta e nao o efeito]]
