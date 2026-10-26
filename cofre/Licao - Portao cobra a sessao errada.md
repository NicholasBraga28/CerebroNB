# Portão cobra a sessão errada

#licao · 2026-10-26

Achada quando uma sessão de teste, aberta só para gerar atividade para o painel, ficou parada esperando o dono.

**Erro:** a sessão de teste só leu cinco notas — não mudou nenhum arquivo — e mesmo assim o [[Peca - Portao de revisao]] barrou o fim do turno dela, listando dez arquivos que outra sessão estava editando. Ela fez o certo (não commitou nem descartou trabalho alheio) e ficou esperando uma decisão que não era dela.

**Causa:** o `portao.ps1` olha o `git status` do repositório inteiro da pasta da sessão, não o que **aquela** sessão mexeu. Com duas sessões no mesmo repositório, uma cobra o trabalho aberto da outra — e a regra "commit só dos arquivos da rodada" impede, com razão, que ela resolva commitando.

**Regra:**

- Trava que cobra tem de cobrar só o que a própria sessão fez. Até o portão saber disso, sessão auxiliar no repositório do Cérebro só abre com a árvore limpa, ou vai para uma worktree.
- O conserto natural já tem dado: o mod `cerebro` grava os arquivos que cada turno tocou em `painel/vivo/atividade/<sessão>.json`. O portão pode ler isso e cobrar só esses. Mexe em trava, então a decisão é do dono — ver [[Pendencia - Portao nao vigia os projetos]], que é a mesma decisão sobre o alcance do portão.

**Como conferir:** com trabalho sem commit no Cérebro, abra uma sessão que só lê arquivos. Se o portão barrar o fim do turno dela, o defeito continua.

## Ligações

[[Peca - Travas no harness]] · [[Regra - Nunca git add -A]]
