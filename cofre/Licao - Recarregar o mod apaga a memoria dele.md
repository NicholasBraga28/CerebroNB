# Recarregar o mod apaga a memória dele

#licao · 2026-10-26

**Erro:** o painel mostrou um cartão "sem sinal" para um turno da sessão principal que tinha terminado bem e estava commitado (`fb27918`). Logo depois, o arquivo da sessão apareceu com o histórico vazio. O título do cartão era a etiqueta crua `<agent-message from=…>` da mensagem do subagente que abriu o turno.

**Causa:** no meio desse turno, o `claude plugin update` reinstalou o mod `cerebro`. O mod recarregou com o estado em memória zerado (`s` em `vivo.ts`), e o fim do turno aberto nunca foi gravado: o arquivo ficou em "trabalhando" até o painel desistir dele. O mod grava `painel/vivo/atividade/<sessão>.json`, mas não relê esse arquivo quando inicia. O título, por sua vez, só limpa os blocos `system-reminder`, não a etiqueta de mensagem de subagente.

**Regra:**

- Estado que precisa sobreviver a recarga é relido do arquivo ao iniciar, não só gravado.
- Turno que estava aberto na recarga fecha como interrompido, em vez de ficar sem sinal.
- Enquanto isso não muda, reinstale o mod no fim do turno, não no meio.

**Consertado no mod 0.2.4 (2026-10-26):**

- `iniciar` relê o arquivo da sessão e mantém o histórico.
- Turno aberto há menos de 10 min continua sendo acompanhado; mais antigo, ou deixado para trás quando outro começa, fecha como "interrompido" (precisa de polimento, com a razão escrita).
- Turno aberto por mensagem de subagente se chama "Relatório de um subagente desta sessão".
- Conferido numa simulação com o código real, em 5 cenários (recarga no meio do turno, turno órfão antigo, turno novo que fecha o velho, corrida do temporizador, título). Também conferido ao vivo: o arquivo desta sessão atravessou a reinstalação para 0.2.4 com o histórico inteiro.

**Ajustado no mod 0.2.5**, depois de uma revisão de contexto limpo:

- nada é gravado antes de a leitura do arquivo antigo terminar;
- turno que começa durante a leitura tem preferência sobre o do arquivo;
- turno restaurado ganha um vigia: sem nenhum evento em 10 min, fecha como interrompido;
- o turno que terminou é pego antes do `next` do `turn.complete`;
- o fechamento solta o turno mesmo com erro.

Os 8 cenários da simulação passam. Limite conhecido: o prazo mede silêncio de eventos, então um turno vivo e calado há mais de 10 min, numa recarga, fecha como interrompido.

**Como conferir:** reinstale o mod no meio de um turno. O histórico tem de continuar no arquivo, e o turno aberto tem de aparecer fechado como interrompido, não como "sem sinal".

## Ligações

[[Peca - Painel]] · [[Licao - Julgamento do turno olhava a ferramenta e nao o efeito]]
