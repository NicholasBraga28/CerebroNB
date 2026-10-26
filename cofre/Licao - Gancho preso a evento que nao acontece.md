# Gancho preso a evento que não acontece

#licao · 2026-10-26

Achada ao investigar por que o backup de conversa nunca rodou. Falha minha — [[Regra - Toda falha vira licao]].

**Erro:** o `backup-conversa.ps1` **nunca rodou sozinho**: três dias, seis sessões, um reinício do app, e `conversas/` só tinha cópias que eu mesmo disparei na mão. O script funciona — leva de 0,4 a 0,8 s e sai com 0 quando chamado com a entrada de um gancho. O defeito estava no gatilho, não no script.

**Causa:** escolhi `PreCompact` e `SessionEnd` sem conferir quando eles disparam, nem se isso combina com o jeito de usar o app.

- `PreCompact` só roda quando a conversa é **compactada** (`/compact`, ou automático ao chegar no limite). Nas seis transcrições do projeto há **zero** compactações — o evento nunca aconteceu.
- `SessionEnd` só roda quando a sessão **termina de forma limpa**: saída, `/clear` ou troca por `/resume`. No app de desktop a sessão não termina: fica parada e é retomada depois. O reinício entre 24 e 26/10 foi o processo sendo encerrado de fora (app fechado ou máquina desligada), sem saída limpa — inferido, porque um encerramento assim não deixa rastro no registro.
- E o `SessionEnd` tem um prazo de **1,5 s** para todos os ganchos juntos, a menos que o gancho declare `timeout`. O nosso passa pelo Git Bash antes do PowerShell; perto do limite, mesmo quando dispara.

**Regra:**

- Gancho que protege dado vai no evento que acontece **em todo uso**. No app, é o `Stop` — fim de cada turno, comprovado pelo [[Peca - Portao de revisao]].
- `SessionEnd` e `PreCompact` servem só de reforço, e com `timeout` explícito.
- Antes de escolher um gatilho, ler na documentação quando ele dispara e conferir contra o jeito real de usar. É a mesma família de [[Licao - Gancho so vale na pasta onde a sessao abre]]: lá o gancho não carregava; aqui carregava e nunca era chamado.

**Como conferir:**

- Depois de um turno qualquer, `conversas/` tem um arquivo com o horário daquele turno.
- Se o `PreCompact` teve chance de rodar: contar nas transcrições as linhas com `subtype` igual a `compact_boundary`. Zero significa que nunca houve compactação.

**Estado:** conserto aplicado em 2026-10-26 com o OK do dono. O backup roda também no `Stop`, guardando `conversas/sessao-<id>.jsonl` (sobrescrito, e pulado quando a transcrição não mudou); o `PreCompact` e o `SessionEnd` ganharam `timeout` explícito, de 30 s e 10 s. Testado com a mesma entrada do gancho: a cópia leva 0,4 s, a segunda chamada sem mudança pula, e o espelho fica idêntico à origem. A regra do gatilho virou parte do `CLAUDE.md`, seção "Sessões e contexto". **Visto disparando pelo próprio app** no fim do turno seguinte: o espelho foi regravado com a última linha da conversa, depois do teste manual, e bate byte a byte com o começo da transcrição.

## Ligações

[[Peca - Travas no harness]] · [[Tecnica - Claude Code]] · [[Peca - Estado e pendencias]]
