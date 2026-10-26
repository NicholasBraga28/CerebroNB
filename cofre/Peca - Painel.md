# Painel

#peca

A tela do CerebroNB: **este cofre em grafo no centro**, o **Claude ao vivo** — cada vez que ele trabalha, a energia sai dele e acende o que ele toca —, e embaixo as tarefas em três raias: pendentes, em execução, concluídas. Toda pendência abre uma revisão com o que falta, por que o Cérebro precisa e dois caminhos para resolver.

## O que mostra

| Área | O que é | De onde vem |
|---|---|---|
| Topo | Átomo (gira enquanto o Claude trabalha) e contagens | Os mesmos dados de baixo |
| Centro | Grafo 3D: cada ponto é uma nota, cada linha uma ligação, os anéis são os eixos de tag | `cofre/*.md` |
| Trilho | Busca, filtro por tipo e o medidor de Suposições (de 0 a 5) | `cofre/` e `ESTADO.md` |
| Pendentes | Itens de Falta e Pendências do `ESTADO.md` e turnos que precisam de polimento — clicáveis | `ESTADO.md`, notas `Pendencia - ...` e o mod |
| Em execução | O turno de cada sessão do Claude, ao vivo: há quanto tempo, quantas ações, a ação de agora | `painel/vivo/atividade/` (o mod) |
| Concluídas | Turnos satisfatórios recentes, com "está boa / precisa polir", e o Já validado | o mod e o `ESTADO.md` |

## O Claude como neurônio

Quando uma sessão trabalha, o nó do Claude ([[Agente - Claude Pro coordenador]]) pulsa no grupo **#agente**. Cada arquivo que ele lê ou edita vira um foco: a energia sai do Claude, passa pelo eixo do grupo da nota (o **#licao**, o **#peca**…) — que dispara em ondas, como o corpo de um neurônio — e **constrói a ligação** até a nota, com faíscas correndo por ela. O foco se apaga em 30 s sem ação nova. Ligação nova que aparece no cofre cresce de uma ponta à outra.

Arquivo do cofre acende a própria nota; arquivo de `projetos/<pasta>/` acende o projeto daquela pasta; o resto do `D:\CerebroNB` acende o [[Projeto - CerebroNB]]; a memória acende o próprio Claude. Com "reduzir movimento" ligado no sistema, a energia aparece parada.

## Revisão de uma pendência

Clicar numa pendente abre a revisão. Para item do `ESTADO.md`, ela mostra as quatro seções da nota (o que falta, por que o Cérebro precisa, resolver manualmente, como conferir). Para turno que precisa de polimento, mostra o que o Cérebro achou, o pedido original e os arquivos mexidos.

- **Resolver manualmente** destaca os passos e oferece **"Já resolvi: pedir conferência"**.
- **Resolver com Prompt Master** monta um pedido `/prompt-master` com a pendência inteira.

Os dois pedidos vão para o **campo de mensagem** de uma sessão do Claude em `D:\CerebroNB` **aberta na tela** — nunca são enviados sozinhos: o dono confere e aperta Enter. Pedido não pego em 10 minutos expira. A página só diz qual tarefa e qual modo; o texto o servidor monta das notas locais, e pedido que não vem da própria página do painel é recusado. Ver [[Tecnica - Claude Code]].

## Satisfatório ou precisa de polimento

O mod julga o fim de cada turno com sinais objetivos: commit feito, arquivo solto, último teste, erro na última ação, turno interrompido. Turno que não editou arquivo nem commitou é **só conversa** e não vira tarefa. Os commits são contados no repositório da pasta da sessão e nos dos arquivos editados. Mudança feita só pelo Bash, sem commit, não aparece, porque o mod só conhece os arquivos que passaram por Edit ou Write. O dono concorda ou não no painel ("está boa" / "precisa polir"), e o voto "precisa polir" dele fica em Pendentes enquanto o turno estiver no painel: os 8 últimos turnos da sessão, até um dia sem atividade. O voto em si fica guardado para a revisão; o placar aparece em Concluídas, e a [[Peca - Revisao periodica]] lê as discordâncias para propor regras melhores — é assim que o Cérebro aprende quando um processo terminou de verdade.

## Como roda

```
cd painel
npm install   # só na primeira vez
npm run dev
```

Abre em http://127.0.0.1:8765. O mod `cerebro` (instalado a partir de `mods/cerebro/`) precisa estar na sessão para a parte ao vivo.

## Por dentro

React 19 + Vite, a pilha do [[Projeto - Pausa frontend]]. O grafo é canvas 2D com projeção 3D feita à mão; a repulsão é O(n²), folgada até umas 500 notas, e parte das posições anteriores quando o cofre muda — nota nova não faz o grafo pular.

| Arquivo | O que faz |
|---|---|
| `src/grafo.js` | Monta o grafo, layout de forças em 3D, desenho, energia do neurônio, ligações crescendo |
| `src/Grafo.jsx` | O canvas no React: laço de quadros, arrastar, rolar, clicar |
| `src/vivo.js` | Lê a atividade, liga arquivo a nota, monta as raias, faz os pedidos e as avaliações |
| `src/App.jsx` | Topo com o átomo, trilho, detalhe, raias e a revisão |
| `api.js` | `/api/atividade`, `/api/pedido`, `/api/avaliacao` |
| `vite.config.js` | O servidor; roda o `painel.ps1` antes de servir os dados |
| `mods/cerebro/hooks/vivo.ts` | No mod: grava cada turno e pega a fila de pedidos |
| `mods/cerebro/hooks/avaliar.ts` | No mod: o julgamento do fim do turno, com teste |

## Comportamentos que não são óbvios

- Rótulo que bate em outro tenta o lado esquerdo; se bater dos dois, some.
- Com uma nota aberta, o grafo desliza para a esquerda.
- Sessão que trabalhava e ficou 10 min sem sinal aparece como **sem sinal**: o processo pode ter sido fechado no meio do turno.
- Com o Claude trabalhando, o cofre é relido a cada 4 s em vez de 15 s, para a ligação nova aparecer logo.
- O gerador é só ASCII, por causa de [[Licao - ps1 sem BOM vira ANSI no PowerShell 5]].

## Ligações

[[Peca - Estado e pendencias]] · [[Peca - Desenho do CerebroNB]] · [[Conceito - Paridade de informacao]] — o painel é a paridade de informação virada para o dono: ver o que o coordenador sabe e faz sem precisar perguntar.
