# O que o Claude Pro libera de modelo

#pendencia · resolvida em 2026-10-26

Resolvida em 2026-10-26. **O Pro não tem teto separado de Opus.** Opus e Sonnet tiram do mesmo saldo, e a Anthropic não publica esse saldo em horas nem em tokens; o que existe é o percentual de cada janela. Antes disso, em 2026-10-23, já se sabia que o Pro libera Opus: o dono trocou para `claude-opus-5-5` e o turno rodou. Isso derrubou a premissa "sem Opus, Sonnet coordena tudo" e levou à [[Decisao - D-08 Opus decide e Sonnet executa]].

## Os tetos, com fonte e data

| O quê | Valor | Fonte |
|---|---|---|
| Janelas do plano | Duas: **5 horas** e **semanal, todos os modelos**. Nenhuma janela por modelo | Cota ao vivo do app (`get_usage`), 2026-10-26 |
| Saldo entre ferramentas | O mesmo para o Claude e o Claude Code: "all activity in both tools counts against the same limits" | [Página oficial do Pro e Max no Claude Code](https://support.claude.com/en/articles/11145838-using-claude-code-with-your-pro-or-max-plan), marcada "Updated this week", lida em 2026-10-26 |
| Teto de Opus e de Sonnet em horas ou tokens | **Não publicado.** A página oficial não traz limite por modelo nem estimativa em horas | Mesma página |
| Quantas janelas de 5 horas cabem na semana | **Pelo menos 7, estimado por medição.** Uma janela de 5 horas chegou a 87% (sessão longa em Opus 5.5, mais um revisor em Sonnet), e a semana inteira estava em 12% | `get_usage` em 2026-10-26, semana iniciada em 2026-10-25 às 21h UTC |
| Custo de um turno curto em Opus | **Cerca de 1 ponto da janela de 5 horas**, medido no turno que resolveu esta nota: uns 20 passos em Opus 5.5, com ~150 mil tokens de contexto. A janela foi de 3% para 4% e a semana de 12% para 13% | `get_usage` antes e depois, 2026-10-26 |

Números que circulam em blogs ("40 a 80 horas de Sonnet") vêm de uma versão antiga da página, da época do Sonnet 4. A própria Anthropic já trocou esses valores, então não valem.

## O que isso muda no Cérebro

- **Quem limita o dia é a janela de 5 horas, não a semana.** Por isso a regra da cota (no `CLAUDE.md`, seção Sessões e contexto) olha a janela de 5 horas: com 85% ou mais, o contexto vai para arquivo.
- **Opus não tem cota própria a preservar.** Ele só gasta o saldo comum mais depressa. A divisão da D-08 continua valendo pelo custo, não por um teto.
- **Revisor do portão em Opus nos diffs de risco:** o plano não impede. O custo real se mede com `get_usage` antes e depois da revisão; a decisão continua sendo do dono.

## Como foi resolvida

Duas fontes, nesta ordem:

1. A cota ao vivo do app, que mostra quais janelas existem.
2. A página oficial da Anthropic, lida no dia.

O número de horas não existe em fonte oficial; a quantidade de janelas por semana veio de medição. Nada veio de memória.

## Como conferir

- `/usage` (ou `get_usage` no app) mostra só as janelas "5-hour limit" e "Weekly · all models".
- A D-08 e a [[Regra - Tarefa cabe em cinco horas]] citam esta tabela.
- Se um dia aparecer uma janela por modelo, esta nota está desatualizada.

## Ligações

[[Agente - Claude Pro coordenador]] · [[Peca - Ciclo de trabalho]] · [[Peca - Portao de revisao]]
