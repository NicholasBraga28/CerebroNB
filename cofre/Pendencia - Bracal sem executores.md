# Braçal sem executores

#pendencia

O [[Peca - Despachante bracal]] existe e recusa despacho com credencial na árvore.

**Feito em 2026-10-26:**

- OmniRoute 3.8.52 e Gemini CLI 0.65.0 instalados.
- OmniRoute preso a esta máquina pelo `subir-omniroute.ps1`.
- `bracal.ps1` ajustado ao PowerShell 5.1 e ao Gemini sem interação.
- Falha do braçal vira registro em `aprendizado/bracal-falhas.jsonl` e entra na revisão.
- Os modelos foram escolhidos ([[Decisao - D-10 Bracal so com modelos escolhidos]]).

## O que falta

1. **Dono:** conectar as duas contas no painel do OmniRoute (http://127.0.0.1:20128): a **OpenCode Zen**, com a chave de API dela, e a **Qoder**, pelo login.
2. **Dono:** liberar o comando do braçal no `.claude/settings.json` (ver "Resolver manualmente"). A política do PowerShell aqui é `Restricted`, e o classificador barra o `Bypass` pedido pelo Claude.
3. **Claude:** criar o combo `bracal` (`priority`: DeepSeek V4, Kimi K2, Qwen3-Max) e conferir com `omniroute simulate`.
4. **Claude:** fazer o primeiro despacho **só de leitura** num repositório de brinquedo, conferir o `meta.json` e o Fechamento, e só depois liberar escrita (`--approval-mode auto_edit` no `$Comandos`).
5. **Dono, para o executor Gemini direto:** rodar `gemini` uma vez e entrar com a conta Google do Gemini Pro.

## Por que o Cérebro precisa

O `CLAUDE.md` manda trabalho de volume para o braçal, para não gastar a cota do Claude Pro com o que não exige julgamento — é o motivo central da [[Decisao - D-01 Um plano Pro no lugar de quatro contas]] e da [[Decisao - D-02 OmniRoute fora do caminho critico]]. Sem executor, todo volume cai na cota do Claude. E o roteamento pelo histórico, que ficou do OpenJarvis na D-09, depende de rodadas do braçal para ter dado.

## Resolver manualmente

1. Suba o OmniRoute: `powershell -NoProfile -ExecutionPolicy Bypass -File D:\CerebroNB\subir-omniroute.ps1`.
2. Abra http://127.0.0.1:20128. Em Providers, conecte a OpenCode Zen (cole a chave de API que ela te dá) e a Qoder (botão de login).
3. No `.claude/settings.json`, em `permissions.allow`, acrescente:
   `"Bash(powershell -NoProfile -ExecutionPolicy Bypass -File D:/CerebroNB/bracal.ps1:*)"`
4. Diga ao Claude "conectei": ele cria o combo e faz o despacho só de leitura no `JAVA-CP-1.2` (por exemplo, "liste as classes e o que cada uma faz").

## Como conferir

`execucoes/` ganha uma pasta com `meta.json` dizendo `saiu: 0` e `limpo: true` (não mexeu em nada), e o painel lateral mostra a rodada em "Execuções".

## Ligações

[[Agente - Gemini Pro auxiliar]] · [[Agente - OmniRoute faixa bracal]]
