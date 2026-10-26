# Retomar

Para uma sessão nova que não sabe nada. Um arquivo, sobrescrito a cada vez que uma tarefa fecha — o `ESTADO.md` diz onde a tarefa está; este diz como pegar o fio.

**Atualizado:** 2026-10-26, pela sessão principal (`85880643`). O braçal está ligado e testado.

## Parou aqui — comece por isto

**O braçal funciona:** Antigravity CLI (`agy` 1.4.7) com o Claude Opus 4.6 fixo, pela assinatura Google do dono ([[Decisao - D-10 Bracal so com modelos escolhidos]]). O primeiro despacho só de leitura passou (`execucoes/20261026-151746-agy-14808`).

- **Próximo uso:** `/bracal` com um volume de verdade. O enunciado cita cada arquivo pelo nome, porque ele não lista pastas e o terminal é negado (ver a skill `bracal`).
- **Dono, recomendado:** acrescentar em `.claude/settings.json`, dentro de `permissions.allow`, a linha `"Bash(powershell -NoProfile -ExecutionPolicy Bypass -File D:/CerebroNB/bracal.ps1:*)"`. Sem ela, o classificador pode barrar o despacho.
- **O que ainda está aberto no Cérebro:** as pendências do `ESTADO.md`.
- **Programas instalados no `AppData\Local`:** só pelo terminal do dono. O app do Claude desvia para uma área privada o que os processos dele gravam ali (memória `armadilhas-das-ferramentas`, item 9).

## Feito em 2026-10-26 (não refazer)

- **Antigravity CLI** em `C:\Users\nicho\AppData\Local\agy\bin\agy.exe`, com assinatura Google conferida, no PATH e com o login do dono.
- **Gemini CLI:** o login Google é recusado para contas pessoais; ficou instalado sem uso. A pasta do Cérebro ficou marcada como confiável nele (`~/.gemini/trustedFolders.json`).

- **Instalados, pelo npm, globais:** OmniRoute 3.8.52 e Gemini CLI 0.65.0.
- **OmniRoute instalado e parado:**
  - ele volta só com uma lista de modelos refeita; pelo OmniRoute, a Qoder não passa ferramentas para o modelo, e os modelos fortes da OpenCode Zen são pagos;
  - sobe só com o `subir-omniroute.ps1`, que o prende a `127.0.0.1`;
  - nunca rodar `omniroute auth`, que exporta as credenciais decifradas.
- **`bracal.ps1` revisado em contexto limpo e consertado** (2026-10-26).
  - Recusa worktree que não é git, que está na `main`/`master`, que começa suja ou que é o próprio Cérebro. Também recusa credencial na árvore (lista ampliada) e regra "sempre permitir" salva no `agy`.
  - Mede o teto da linha de comando já com as aspas, registra falha quando o executor nem inicia (`nao-iniciou`) e não trava se um neto segurar a saída.
  - As recusas foram testadas uma a uma.
  - **O despacho real depois dos consertos não foi testado:** o classificador barrou o `-ExecutionPolicy Bypass` ("Security Weaken"). Falta a regra do dono em `permissions.allow`.
- **Mod `cerebro` 0.2.5:** sobrevive à recarga, conferido ao vivo.
- **Painel ao vivo:** achados das duas revisões consertados.
- **Relatório:** `O-QUE-FOI-FEITO.md` entregue.

## Pontas soltas

- A política do PowerShell aqui é `Restricted`: script só roda com `-ExecutionPolicy Bypass`, e o classificador barra o Claude de fazer isso sem a regra liberada.
- O painel (porta 8765) foi subido pela sessão principal e pode ficar órfão. Confira a porta antes de subir outro.
- A sessão de teste `local_7d47158d` ainda tem um pedido antigo no campo de mensagem. Não o envie.

## Como retomar

1. Abra uma sessão nova **em `D:\CerebroNB`**. Ela carrega sozinha o `CLAUDE.md`, as regras globais (`regras-globais.md`, importado pelo `~/.claude/CLAUDE.md`), as skills, as travas e a memória.
2. Diga: *"Leia o `RETOMAR.md` e o `ESTADO.md` e continue de onde parou."*
3. Uma tarefa por sessão: terminou, reescreva o `ESTADO.md` e este arquivo, e abra outra sessão para o próximo assunto.

## O que é o CerebroNB, em 5 linhas

Coordenador de IA do Nicholas: **Claude Pro** coordena (Opus decide e desenha, Sonnet roda o ciclo), o **braçal** é o Antigravity CLI com o Claude Opus 4.6, pela assinatura Google; o Gemini Pro e o **OmniRoute** estão parados (D-10). Regra-mãe: *reversível é automático, irreversível espera* — push só com OK citando o hash. Toda falha vira lição (erro, causa, regra, como conferir). Mora em `D:\CerebroNB` (git local, sem remoto); os projetos ficam em `projetos/`. Mapa completo: `cofre/00 Mapa.md`.

## Já funciona, conferido

- Regras, skills (`decidir`, `atacar`, `bracal`, `revisar`, `projeto`), travas e memória carregando em sessão nova; regras globais vindo do Cérebro.
- Backup de conversa no fim de cada turno, visto disparando sozinho em 2026-10-26.
- Portão no fim do turno; `pre-push` no repositório do Cérebro, testado contra remoto descartável.
- Painel React (`cd painel` e `npm run dev`, abre em http://127.0.0.1:8765) com o Claude **ao vivo** (átomo girando, raia *Em execução*, energia no grafo), revisão clicável de cada pendência e os botões "Resolver manualmente" / "Resolver com Prompt Master". Mod `cerebro` 0.2.1 instalado a partir de `mods/cerebro/` — só entra em sessão nova; o pedido do painel só entra no campo de mensagem de sessão **aberta na tela**.
- Toda pendência do `ESTADO.md` aponta para uma nota `Pendencia - ...` com quatro seções; é dela que o painel tira a explicação.
- Skill `prompt-master` (de terceiros, MIT) em `.claude/skills/prompt-master/`, lida inteira antes de instalar.
- `projetos/` com os dois projetos do `C:` por junção; tipo **Técnica** no cofre (22 notas, ligadas aos projetos); skill `/projeto`.
- Revisão periódica: `revisar.py` + `/revisar`, revisados em contexto limpo.

## Em aberto, nesta ordem

1. **Braçal** — com a regra do dono em `permissions.allow`, rodar de novo os dois despachos de teste: só leitura, que tem de sair `limpo: true`, e escrita do `nota.txt`, que tem de aparecer em `tocados`. Os pedidos estão no scratchpad da sessão `85880643`; se ele tiver sumido, reescreva-os, são duas linhas. O repositório de brinquedo é o `agy-brinquedo`, no ramo `teste-bracal`.
2. **Segunda revisão** — `/revisar` (a última foi em 23/10). Da primeira, ainda esperam o dono: proposta 1 (adiada), proposta 2 (memória sob git, já liberada) e achado B (gancho que lembra a lição). Tudo em `revisoes/2026-10-23.md`.
3. **Portão nos projetos** — hoje ele só vigia o git do Cérebro. É trava: decisão do dono.
4. **`pre-push` no `reservas-massagem`**, e o primeiro `/projeto` de verdade (bom teste: clonar o `JAVA-CP-1.2`).
5. Destino do backup no Drive, e as duas pendências dos projetos (duração da sessão na Pausa, links do perfil).

## Armadilhas que a próxima sessão precisa saber

- Caminho do Windows ou texto com `\` nunca passa por `sed`, heredoc ou `printf` no Bash — vai pelo Edit ou é montado em Python. É regra no `CLAUDE.md`.
- PowerShell 5.1: `.ps1` só ASCII, sem `2>$null` em executável nativo, sem `@()` em lista genérica (memória `powershell-5-armadilhas`).
- Write/Edit exigem Read nesta conversa — arquivo copiado ou mexido por outra sessão conta como não lido.
- Junção em `projetos/` se desfaz com `cmd /c rmdir`, **nunca** apagando a pasta (pode apagar o projeto de verdade).
- O resto do `D:` é só leitura para o usuário (o disco veio de outra instalação do Windows); só `D:\CerebroNB` foi liberado.
- `TaskStop` não mata o servidor que a tarefa subiu: conferir a porta depois de parar.

## Onde está cada coisa

| O quê | Onde |
|---|---|
| Regras do Cérebro / regras globais | `CLAUDE.md` / `regras-globais.md` |
| Estado e pendências | `ESTADO.md` |
| Cofre Obsidian | `cofre/` — comece por `00 Mapa.md` |
| Projetos e índice | `projetos/`, `projetos/INDICE.md` |
| Mod do painel lateral | `mods/cerebro/` |
| Backups de conversa | `conversas/` (fora do git) |
| Revisões | `revisoes/` (fora do git) |
| Memória | `C:\Users\nicho\.claude\projects\D--CerebroNB\memory\` |
| Transcrições originais | `C:\Users\nicho\.claude\projects\D--CerebroNB\*.jsonl` |
