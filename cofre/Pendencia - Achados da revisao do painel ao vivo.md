# Achados da revisão do painel ao vivo

#pendencia

O revisor de contexto limpo leu o commit `d8acf70` (painel ao vivo, mod 0.2.1) em 2026-10-26 e conferiu cada achado com simulação. Nenhum é grave; nada foi consertado ainda. Releia o trecho antes de cada conserto.

## O que falta

**Mod** (`mods/cerebro/hooks/`):

1. `vivo.ts`, `terminarTurno`: não confere se `s.turno` ainda é o turno que está fechando. Se o turno seguinte começa enquanto o git roda, o fim do anterior o apaga do painel. Guardar o id e comparar.
2. `vivo.ts`, `sinaisDoGit`: contar commits também no repositório do `cwd` da sessão. Ver [[Licao - Julgamento do turno olhava a ferramenta e nao o efeito]].
3. `avaliar.ts`, `COMANDO_DE_TESTE`: casa em qualquer ponto do comando. `git commit -m "corrige tsc"`, `cat testar.ps1` e `grep pytest` contam como teste. Ancorar no início de cada comando.
4. `vivo.ts`, no `turn.start`: tirar do pedido gravado os blocos de aviso do sistema (`system-reminder`). Hoje um cartão do painel tem esse nome.
5. `vivo.ts`, `olharFila`: um `ts` no futuro nunca expira, e o pedido não tem limite de tamanho.

Depois de 1 a 5: `tsc`, `claude plugin test`, versão 0.2.2, `claude plugin marketplace update cerebronb` e `claude plugin update cerebro@cerebronb`.

**Painel** (`painel/`):

6. `src/vivo.js`, `montarRaias`: o voto "precisa polir" do dono num turno que não é o último faz o cartão sumir. O voto do dono vai sempre para Pendentes.
7. `src/vivo.js`, `pedir`: para de consultar depois de 12 s e fica dizendo "nenhuma sessão pegou". Seguir até os 10 min de validade, mais devagar.
8. `src/vivo.js:75`: o último arquivo editado continua aceso a cada ação nova.
9. `src/App.jsx:90`: a assinatura do grafo não inclui `resumo`.
10. `vite.config.js`: `server.cors: false` (hoje qualquer página em `localhost` lê a atividade) e `strictPort: true` (se a porta mudar, todo POST dá 403).
11. `api.js`: arquivo de sessão nunca expira. Ignorar os parados há mais de um dia.

**Revisão:**

12. `revisar.py`: passar o `pedido` da avaliação por `limpar_mensagem`, e filtrar `ler_avaliacoes` por `desde`.

**Documentos:** o `CLAUDE.md` (Painel e pendências) e o [[Peca - Painel]] prometem "satisfatório = commitado e teste passando" e "sem arquivo mudado = conversa". Alinhar ao código depois do conserto.

## Por que o Cérebro precisa

O painel é onde o Cérebro aprende quando um processo terminou bem. Se ele julga errado (commit não contado, teste fantasma) ou perde turnos, o placar contra o dono ensina errado, e a revisão periódica propõe mudanças em cima de dado ruim.

## Resolver manualmente

Numa sessão nova em Sonnet: *"Leia esta nota e corrija os itens: um commit para o mod, outro para o painel."* Faça 1 a 5 primeiro e reinstale o mod; depois 6 a 12.

## Como conferir

- Um turno que só commita pelo Bash: o painel mostra "1 commit(s)", e o cartão de polimento anterior sai de Pendentes.
- `curl -i -H "Origin: http://localhost:3000" http://127.0.0.1:8765/api/atividade`: sem `Access-Control-Allow-Origin` na resposta.
- Nenhum cartão do painel se chama `system-reminder`.

## Ligações

[[Peca - Painel]] · [[Licao - Julgamento do turno olhava a ferramenta e nao o efeito]]
