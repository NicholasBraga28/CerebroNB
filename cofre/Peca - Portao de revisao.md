# Portão de revisão

#peca

A peça que faz o Cérebro trabalhar sem você olhando. Mora em `.claude/settings.json`.

## Como funciona

| Gatilho | O que faz |
|---|---|
| `PostToolUse` em Edit/Write | Marca a worktree como suja |
| **`Stop`** | Se está suja e não passou pela revisão, **bloqueia o fim do turno** e devolve o motivo |
| `Stop` e `PreCompact` | Reescrevem o `ESTADO.md` — ver [[Peca - Estado e pendencias]] |

Então `/atacar` deixa de ser comando que você digita e passa a ser portão que dispara sozinho. Você só digita quando quiser atacar algo fora do ciclo.

## Por que hook e não instrução

Regra no `CLAUDE.md` é instrução: num turno longo, dá para esquecer. Hook é imposto pelo harness. Ver [[Decisao - D-07 Travas no harness e nao em script]].

## Quem ataca

Um [[Agente - Subagente de contexto limpo]], não a própria sessão — mesmo contexto, mesmo ponto cego. É a exceção que justifica [[Regra - Fan-out e excecao]].

## O teto, que é obrigatório

**Duas tentativas.** Reprova, tenta de novo, reprova — na terceira ele escreve em Pendências e encerra sem commitar.

> Sem esse teto o portão é mais perigoso que a falta dele: sozinho, de madrugada, o laço queima a semana inteira de cota do Pro.

Segunda mitigação: Suposições com mais de 5 linhas vira item de Pendências ("pare e revise"), e ele passa a só fazer o reversível óbvio.

## Ligações

[[Decisao - D-04 Reversivel e automatico]] · [[Peca - Ciclo de trabalho]] · [[Licao - Interromper o chat mata workflow]]
