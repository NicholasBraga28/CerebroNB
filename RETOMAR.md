# Retomar

Para uma sessão nova que não sabe nada. Um arquivo, sobrescrito a cada vez que uma tarefa fecha — o `ESTADO.md` diz onde a tarefa está; este diz como pegar o fio.

**Atualizado:** 2026-10-26, pela sessão principal (`85880643`). O braçal está ligado ao Gemini Pro e espera o login do dono.

## Parou aqui — comece por isto

**Ligar o braçal.** A pendência é a [[Pendencia - Bracal sem executores]] e a decisão, a [[Decisao - D-10 Bracal so com modelos escolhidos]].

**Atenção (2026-10-26):** o Gemini CLI recusou a assinatura Gemini Pro do dono (contas pessoais não são mais aceitas; o caminho agora é o Antigravity CLI, `agy`). Os passos abaixo valem só se o dono escolher a chave de API. A escolha está aberta entre Antigravity CLI (não testado), chave de API do Gemini, OmniRoute com a Zen paga, ou sem braçal; ver a D-10. A pasta do Cérebro ficou marcada como confiável no Gemini CLI (`~/.gemini/trustedFolders.json`); não há configuração `.gemini` no Cérebro.

1. **O dono, antes de tudo:**
   - **Entrar no Gemini:** rodar `gemini` num terminal, escolher **Login with Google** e entrar com a conta do Gemini Pro. `/model` mostra os modelos da conta e `/quit` sai. Se o login reclamar do cofre de senhas, rodar `npm install -g --allow-scripts=@github/keytar @google/gemini-cli`.
   - **Liberar o comando:** em `.claude/settings.json`, dentro de `permissions.allow`, acrescentar `"Bash(powershell -NoProfile -ExecutionPolicy Bypass -File D:/CerebroNB/bracal.ps1:*)"`.
2. **O Claude, depois:**
   - **Conferir o modelo.** A conta precisa ter o `gemini-3.1-pro-preview`, que está fixo no `$Comandos` do `bracal.ps1` (é Suposição). Se não tiver, trocar pelo Pro que o `/model` mostrar, nunca pelo `auto` nem por um Flash.
   - **Primeiro despacho só de leitura,** com `/bracal`, no `JAVA-CP-1.2` (por exemplo, "liste as classes e o que cada uma faz"). Tem de sair `meta.json` com `saiu: 0` e `limpo: true`, e a saída tem de ter o Fechamento.
   - **Só então liberar escrita:** `--approval-mode auto_edit` no `$Comandos`.
   - Se falhar, o `bracal.ps1` já grava `aprendizado/bracal-falhas.jsonl`, e a tarefa volta para o coordenador.

## Feito em 2026-10-26 (não refazer)

- **Instalados, pelo npm, globais:** OmniRoute 3.8.52 e Gemini CLI 0.65.0.
- **OmniRoute instalado e parado:**
  - ele volta só com uma lista de modelos refeita; pelo OmniRoute, a Qoder não passa ferramentas para o modelo, e os modelos fortes da OpenCode Zen são pagos;
  - sobe só com o `subir-omniroute.ps1`, que o prende a `127.0.0.1`;
  - nunca rodar `omniroute auth`, que exporta as credenciais decifradas.
- **`bracal.ps1` ajustado ao PowerShell 5.1:** `.cmd`, argumentos, entrada em UTF-8 e encerramento da árvore de processos. O arquivo é só ASCII e não tem erro de sintaxe, mas **ainda não rodou nenhuma vez**.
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

Coordenador de IA do Nicholas: **Claude Pro** coordena (Opus decide e desenha, Sonnet roda o ciclo), **Gemini Pro** auxilia sem a última palavra e hoje também faz o braçal; o **OmniRoute** está instalado e parado (D-10). Regra-mãe: *reversível é automático, irreversível espera* — push só com OK citando o hash. Toda falha vira lição (erro, causa, regra, como conferir). Mora em `D:\CerebroNB` (git local, sem remoto); os projetos ficam em `projetos/`. Mapa completo: `cofre/00 Mapa.md`.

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

1. **Braçal** — instalar o Gemini CLI e o OmniRoute; depois, primeiro despacho só de leitura.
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
