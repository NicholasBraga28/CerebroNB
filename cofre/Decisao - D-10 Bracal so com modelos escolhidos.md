# D-10 — Braçal só com os modelos que o dono escolheu

#decisao · 2026-10-26

> **O que vale hoje está na seção "Decisão final":** Antigravity CLI com o Claude Opus 4.6. As seções "Decisão", "Decisão revista" e "Consequência" são o caminho até lá (OmniRoute, depois Gemini CLI) e ficam como histórico.

## Contexto

O OmniRoute tem um modo `auto` que escolhe sozinho entre ~1.400 modelos, inclusive os pequenos. O dono pediu para escolher os modelos ele mesmo, para que nenhum modelo fraco deixe deficiência nos processos do Cérebro.

## Decisão

- **Combo `bracal`, estratégia `priority`**, só com os modelos escolhidos:
  1. **DeepSeek V4**, pela OpenCode Zen (`opencode-zen`, com chave de API);
  2. **Kimi K2** e **Qwen3-Max**, pela Qoder (`qoder`, com login OAuth).
- **Nunca `auto`.** O reserva só alterna entre os modelos da lista.
- **Quando todos falham, ou a cota grátis acaba:**
  - o `bracal.ps1` grava a falha em `aprendizado/bracal-falhas.jsonl`;
  - a revisão periódica a lê como candidata a lição;
  - a tarefa volta para o coordenador (o Claude). Nada de tentar outro modelo.
- **Agente:** o OmniRoute veste o **Gemini CLI** (`omniroute run gemini --model bracal`), o mesmo CLI do executor Gemini Pro.

## Decisão revista (2026-10-26): Gemini Pro direto

- **O braçal é o executor Gemini:** o Gemini CLI com o login Google do dono, pago pela assinatura Gemini Pro. Não há custo extra.
- **O modelo é fixo,** `-m gemini-3.1-pro-preview` no `$Comandos` do `bracal.ps1`. O padrão do CLI (`auto-gemini-3`) alterna para o Flash.
  - Sem acesso a esse modelo, o despacho falha, vira registro em `aprendizado/bracal-falhas.jsonl` e volta ao coordenador.
  - O nome do modelo é Suposição até o primeiro despacho.
- **O OmniRoute fica instalado, mas parado.** O combo `bracal` não foi criado. Para ele voltar, a lista tem de ser refeita: a Qoder está fora, e os modelos fortes da OpenCode Zen são pagos.
- **Não muda:** nunca `auto`, e falha vira aprendizado e devolve a tarefa.

## Decisão final (2026-10-26): Antigravity CLI com Claude Opus 4.6

- **Executor:** o Antigravity CLI (`agy` 1.4.7, assinado pela Google LLC), com a conta Google do dono. Ele sai da assinatura Google, não da cota do Claude Pro.
- **Modelos da conta:** Gemini 3.8 Flash, Claude Sonnet 4.6, Claude Opus 4.6 e GPT-OSS 120B. Não há Gemini Pro.
- **Modelo fixo, escolhido pelo dono:** `claude-opus-4-6-thinking`. É o padrão do `bracal.ps1`.
- **Testado no mesmo dia:**
  - sem interação, ele responde e lê arquivo pelo nome;
  - **não lê a entrada padrão**, então o pedido vai no `-p`;
  - **listar pasta vira comando de terminal**, que é negado; aí ele sai com 0 e saída vazia, o que agora conta como falha (`sem-saida`);
  - o `--mode plan` não serve com o Opus: ele guarda a resposta num plano.
- **Primeiro despacho só de leitura** (`execucoes/20261026-151746-agy-14808`): saiu 0, `limpo: true` e Fechamento presente. Mas a resposta afirmava que `soma("2", 3)` devolve `"23"`, quando em Python isso dá `TypeError`. Prova de que o braçal é insumo e o coordenador confere.

**Avaliado e adiado (2026-10-26): o Antigravity como revisor auxiliar.**

- A ideia: segunda opinião só de leitura em desenho e diff, com o Opus 4.6, mais o Gemini 3.8 Flash como olhar de outra família de modelos, e o coordenador conferindo cada achado.
- O motivo: as revisões de contexto limpo de 26/10 gastaram ~760 mil tokens da cota do Claude Pro.
- O limite: o Antigravity não roda comandos, então só complementaria o revisor Sonnet.
- O dono decidiu: **não por ora.** O Antigravity fica só como braçal.
- Para retomar: rodar as duas revisões lado a lado numa revisão real e comparar achados e custo.

## O Gemini CLI recusou a assinatura (2026-10-26)

- O login Google funcionou, mas o Gemini CLI 0.65 recusou a conta: "This client is no longer supported for Gemini Code Assist for individuals", com a indicação de migrar para o Antigravity.
- Relatos de terceiros datam o corte de meados de 2026 e dizem que ele vale também para contas Google AI Pro (gemini-cli#28229). O substituto é o **Antigravity CLI (`agy`)**.
- Logo, o "Gemini Pro direto" não funciona pelo Gemini CLI. O braçal volta a esperar a escolha do dono entre quatro caminhos:
  - **Antigravity CLI:** ainda não testado.
  - **Chave de API do Gemini.**
  - **OmniRoute com a Zen paga.**
  - **Sem braçal por ora.**
- Lição na memória: `premissa-de-plano-se-confere-no-plano`, onde essa opção ter ido para a pergunta sem teste foi registrada como falha.

## Por que a primeira lista caiu

As duas escolhas não se sustentaram quando conferidas:

- **A Qoder não serve para o braçal.** O próprio OmniRoute descreve o acesso a ela assim:
  - por token pessoal, exige o `qodercli`, não passa ferramentas para o modelo e tem limite de 45 s;
  - por chave, vai pela DashScope;
  - o login no navegador depende de configuração de administrador;
  - e ela vem marcada com risco de violar os termos (`src/shared/constants/providers/oauth.ts`).
  - Sem ferramentas, o agente não lê nem edita a worktree.
- **O "DeepSeek V4 grátis" é a versão flash.** Na lista ao vivo de `opencode.ai/zen/v1/models` (85 modelos), os grátis são só `deepseek-v4.1-flash-free`, `glm-5.3-flash-free` e modelos menores. Os fortes (`deepseek-v4-pro`, `kimi-k2.7-code`, `kimi-k3`, `qwen3.8-max`) estão na mesma conta, mas são pagos por uso.

O dono escolheu, então, o Gemini Pro direto (acima).

## Motivo

Modelo fraco não falha alto: entrega algo plausível e errado, e o erro só aparece depois, na revisão ou em produção. Lista fechada mais falha que devolve a tarefa troca um pouco de cobertura por previsibilidade. Isso combina com a [[Decisao - D-02 OmniRoute fora do caminho critico]]: o braçal é insumo, e quem fecha é o coordenador.

## Consequência

- Mudar a lista é mudar o combo (`omniroute combo create`) e esta nota.
- A ordem do `priority` é Suposição até o primeiro mês de rodadas. Ela fica DeepSeek V4, Kimi K2, Qwen3-Max porque o README dá a DeepSeek V4 sem teto de tokens.

## Ligações

[[Agente - OmniRoute faixa bracal]] · [[Peca - Despachante bracal]] · [[Pendencia - Bracal sem executores]]
