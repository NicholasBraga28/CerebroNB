# D-08 — Opus decide e desenha, Sonnet roda o ciclo

#decisao · 2026-10-23

## Contexto

O desenho do CerebroNB partiu de uma premissa: o Claude Pro não libera Opus, então **Sonnet coordena tudo**. Em 2026-10-23 o dono trocou a sessão para `claude-opus-5-5` com `/model` e o turno seguinte rodou em Opus. A premissa estava errada — o plano libera Opus.

**Quanto**, respondido em 2026-10-26 ([[Pendencia - O que o Claude Pro libera de modelo]]):

- O Pro não tem teto separado de Opus. Há duas janelas, 5 horas e semanal, ambas para todos os modelos, e o saldo é o mesmo para o Claude e o Claude Code.
- A Anthropic não publica o teto em horas nem em tokens.
- Por medição, a semana comporta pelo menos 7 janelas cheias de 5 horas: uma janela a 87% deixou a semana em 12%.

## Decisão

| Momento | Modelo |
|---|---|
| Ciclo do dia a dia: enunciado, edição, teste, commit | **Sonnet** — padrão de toda sessão nova |
| `/decidir`, desenho de arquitetura, atacar um desenho ou uma decisão | **Opus** |
| Subagente de leitura e revisor do [[Peca - Portao de revisao]] | **Sonnet** |

Como se troca:

- **Dono presente:** ele roda `/model opus` para a conversa de decisão e `/model sonnet` quando ela estiver registrada.
- **Dono ausente:** o coordenador manda o desenho para um **subagente com `model: opus`**, de escopo fechado. O resultado vira Suposição ou Pendência no `ESTADO.md` — decisão que é do dono continua esperando por ele.

O padrão Sonnet está em `"model": "sonnet"` no `.claude/settings.json`: mecanismo, não instrução, como manda a [[Decisao - D-07 Travas no harness e nao em script]].

## Motivo

É a divisão do Cérebro original, onde o coordenador era Opus e o volume ia para fora. Aqui o volume é do próprio Claude, então a divisão passa para dentro do plano: Opus no que muda o rumo, Sonnet no que executa o rumo.

Opus gasta a cota do Pro bem mais rápido, e do mesmo saldo do Sonnet: não existe uma cota de Opus à parte para guardar. Usar Opus no ciclo inteiro deixaria [[Regra - Contexto e dinheiro]], [[Regra - Fan-out e excecao]] e [[Regra - Tarefa cabe em cinco horas]] **mais** duras, não mais leves.

## Por que subagente quando o dono não está

O `/model` é comando do dono; o coordenador não troca o próprio modelo. Sem o subagente, todo desenho feito sozinho cairia em Sonnet — exatamente o trabalho que mais pede Opus. O subagente resolve sem dar ao coordenador um Opus aberto: ele recebe uma pergunta fechada e devolve uma recomendação.

## Consequência

Corrige a premissa de [[Agente - Claude Pro coordenador]] e do passo 1 do [[Peca - Ciclo de trabalho]]. Reversível com duas linhas: o `"model"` do `settings.json` e a seção Modelo do `CLAUDE.md`.

## Ligações

[[Decisao - D-01 Um plano Pro no lugar de quatro contas]] · [[Agente - Subagente de contexto limpo]]
