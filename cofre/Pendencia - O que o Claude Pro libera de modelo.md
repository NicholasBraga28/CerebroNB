# O que o Claude Pro libera de modelo

#pendencia

**Meio resolvida em 2026-10-23.**

## O que já se sabe

**O Pro libera Opus.** O dono trocou a sessão para `claude-opus-5-5` com `/model` e o turno seguinte rodou nele. A premissa original do desenho — "sem Opus, Sonnet coordena tudo" — estava errada, e foi substituída pela [[Decisao - D-08 Opus decide e Sonnet executa]].

## O que ainda falta

**Quanto.** Opus gasta a cota bem mais rápido que Sonnet, e o teto semanal de cada um no seu plano não está registrado em lugar nenhum. Número de memória não serve — os tetos já mudaram mais de uma vez.

**Espera:** você rodar `/usage` depois de alguns dias usando a divisão da D-08, e me passar o que aparece para Opus e para Sonnet.

## O que depende disso

- Se o Opus sobra: dá para subir o revisor do [[Peca - Portao de revisao]] para Opus nos diffs de risco.
- Se o Opus aperta: o subagente de desenho com o dono ausente vira exceção, não padrão.
- [[Regra - Tarefa cabe em cinco horas]] ganha um número de verdade no lugar de "ordem de grandeza".

Ver [[Agente - Claude Pro coordenador]] e o passo 1 do [[Peca - Ciclo de trabalho]].
