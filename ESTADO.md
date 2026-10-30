# Estado

Um arquivo, sobrescrito — não um por dia. Cada item de **Falta** e **Pendências** termina com a nota do cofre que o explica (`→ [[Pendencia - ...]]`): é dela que o painel tira o que falta, por que o Cérebro precisa, como resolver na mão e como conferir.

**Atualizado:** 2026-10-30 · **Tarefa:** D-11 — Antigravity como agente de suporte, avisos de gasto no mod (0.2.7), `/fechar` e revisão no Antigravity

## Onde está

O CerebroNB inteiro mora em `D:\CerebroNB` desde 2026-10-24: regras, travas, skills, scripts, cofre, painel, revisões, mod e o histórico do git. A cópia do `C:` foi apagada depois de conferida.

## Já validado

- Mudança para o `D:`: 603 arquivos copiados, conteúdo idêntico por hash, `git fsck` limpo, mesmo HEAD e mesmo `git status`
- Regras globais vindo do Cérebro: numa sessão nova, sem abrir arquivo, o modelo respondeu o caminho de `_paralelos` em `D:\CerebroNB\projetos`, os exemplos `site-portfolio` e `planilha-financas` e o índice `projetos\INDICE.md` — tudo só existe em `regras-globais.md`, então o import do `~/.claude/CLAUDE.md` funciona. A mesma sessão listou as skills `projeto` e `decidir`.
- Backup de conversa disparado pelo próprio app em 2026-10-26: no fim do turno, `conversas/sessao-85880643-....jsonl` foi regravado com a última linha às 00:36:53, depois do meu teste manual, e é exatamente o começo da transcrição original (comparação byte a byte). Com isso, todos os ganchos do Cérebro (portão, travas, backup) já foram vistos disparando de verdade.
- Travas testadas de verdade: `git push` e leitura de `.env` barrados pela permissão; `git -C <pasta> push`, que escapava dela, barrado pelo `pre-push` contra um remoto descartável (ver `Licao - Permissao por prefixo nao pega toda grafia do comando`)
- Infraestrutura da revisão revisada em contexto limpo e corrigida: o `revisar.py` acha as transcrições em `~/.claude/projects/D--CerebroNB` (antes achava zero), guarda repetição e reenvio de verdade, e o `--marcar` só marca a hora de uma geração de sinais. Autoteste cobre os casos novos.
- Regra de lição aprendida gravada na memória e no cofre, com os achados do GitHub aplicados retroativamente
- Painel ao vivo conferido em 2026-10-26: uma sessão de teste com o mod 0.2.0 gravou o turno (5 leituras, depois "só conversa", certo — não mudou arquivo); o cartão *ao vivo*, o relógio e a energia do neurônio aparecem na tela; a revisão de pendência mostra as quatro seções e os dois botões; o pedido do painel entrou no campo de mensagem da sessão de teste assim que ela foi aberta na tela. As rotas recusam pedido de outro site (403).
- Braçal ligado em 2026-10-26: Antigravity CLI (`agy` 1.4.7) com Claude Opus 4.6. O primeiro despacho só de leitura saiu com 0, `limpo: true` e Fechamento (`execucoes/20261026-151746-agy-14808`). A resposta tinha um erro de conteúdo (`soma("2", 3)` não devolve `"23"`), o que confirma a regra de que o braçal é insumo. Depois da revisão de contexto limpo e dos consertos, dois despachos reais confirmaram o `limpo` e o `tocados`: o só de leitura saiu `limpo: true`, e o de escrita listou `nota.txt`.

- D-11 em 2026-10-30: o mod 0.2.7 passa nos 13 testes e no `tsc`; o painel mostra o nó como "Agente suporte Antigravity", com as ligações de antes e as novas (14).

## Falta

- **Pre-push nos projetos** — o do próprio Cérebro já tem, instalado e testado em 2026-10-24; falta o `reservas-massagem`. → [[Pendencia - Pre-push nos projetos]]
- **Backup no Drive** — trocar o `$Destino` do `backup-conversa.ps1` por uma pasta do Google Drive. → [[Pendencia - Backup no Drive]]
- **/cerebro sobe o servidor do painel** — adiado pelo dono em 2026-10-27; falta decidir se o servidor vive só com a sessão ou fica rodando sozinho. → [[Pendencia - Cerebro sobe o servidor do painel]]

## Último commit

O cerebronb é repositório git local desde 2026-10-23, sem remoto — `git log -1` mostra o último. Primeiro: `5f5c7c9`, estado inicial.

## Pendências

- **Duração da sessão divergente** na Pausa — decisão de onde o valor passa a morar. → [[Pendencia - Duracao da sessao divergente]]
- **Links de exemplo** no README do perfil — faltam os links de verdade. → [[Pendencia - Perfil do GitHub com links de exemplo]]
- **Portão não vigia os projetos** — estender o portão é mexer em trava: decisão sua. → [[Pendencia - Portao nao vigia os projetos]]
- **Propostas da revisão de 23/10** — proposta 1 adiada, proposta 2 liberada, achado B e a segunda revisão. → [[Pendencia - Propostas da revisao de 23-10]]

## Suposições

- O `bracal.ps1` chama o `agy` pelo caminho fixo `%LOCALAPPDATA%\agy\bin\agy.exe`. Se ele mudar de lugar numa atualização, o despacho falha com `nao-iniciou` e fica registrado.
- Limiares do aviso de gasto (D-11): revisão a cada 4 commits ou com 150 mil tokens; fechar com 300 mil ou com a cota de 5 h em 85%. São chute até haver números reais.
- Quanto a cota Google do Antigravity aguenta com o Opus 4.6 ainda não se sabe; a revisão usa o Sonnet 4.6 para render mais.
- O aviso do mod só foi testado como função pura: o disparo de verdade (`session.measure` → aviso fixo e comando no campo) se confere na primeira sessão que passar de 150 mil tokens ou de 4 commits.
- `"model": "sonnet"` no `settings.json` usa o apelido, não o ID completo, para acompanhar a versão atual do Sonnet. Confirmar na primeira sessão nova que ela abre em Sonnet.

## Registro do portão

O `portao.ps1` anexa aqui, no fim do arquivo, uma linha cada vez que desiste depois de duas tentativas. Esta seção existe para essas linhas não caírem em Suposições.
