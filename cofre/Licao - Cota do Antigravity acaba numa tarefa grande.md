# Lição — a cota do Antigravity acaba numa tarefa grande

#licao · 2026-10-30

**Erro:** o rascunho do README do Cérebro, despachado ao Antigravity com o Opus 4.6, saiu com código 3 depois de 5,7 min, sem escrever nada (`execucoes/20261030-120130-agy-5696`). O `erro.txt` diz `RESOURCE_EXHAUSTED (code 429): Individual quota reached`, com renovação em ~75 h. Minutos antes, uma revisão com o Sonnet 4.6 tinha passado em 1,1 min.

**Causa:** o pedido mandava ler ~50 arquivos. O `agy` abriu **7 subagentes em paralelo** para lê-los, e cada um gastou da mesma cota. A cota individual da assinatura Google para os modelos Claude é pequena e renova em dias, não em horas.

**Regra:**
- Pedido ao Antigravity diz **"não abra subagentes; leia em sequência"** e cita poucos arquivos. Para tarefa que precisa de muito contexto, mande o resumo pronto no pedido, não a lista de 50 arquivos.
- Papel de leitura e revisão vai para o Sonnet 4.6, nunca para o Opus. O Opus fica para rascunho curto.
- Com a cota esgotada, a tarefa volta para o Claude na hora (D-11), e o Antigravity fica parado até a data de renovação, anotada no `ESTADO.md`.

**Como conferir:** depois de cada despacho, `erro.txt` sem `RESOURCE_EXHAUSTED`. No `saida.txt`, nenhuma linha "subagents"/"background task".

Ligações: [[Decisao - D-11 Antigravity como agente de suporte]] · [[Agente - Antigravity bracal]] · [[Regra - Contexto e dinheiro]]
