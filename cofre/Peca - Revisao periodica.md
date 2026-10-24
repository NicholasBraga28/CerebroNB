# Revisão periódica

#peca

O Cérebro aprendendo com o próprio histórico. Duas partes: `revisar.py` (sem IA) e a skill `/revisar` (julgamento). Ver [[Decisao - D-09 Revisao periodica com niveis de risco]].

## Como anda

1. **`revisar.py`** lê as transcrições do Claude Code desde a última revisão e reduz a sinais com evidência — sessão e horário. Deduplica as cópias que todo fork carrega da sessão-mãe (na primeira revisão, 5.796 linhas de 7.908 eram cópia), separa o que o dono escreveu do que o sistema injetou, agrupa erros pela linha que parece erro. Sai `revisoes/<data>-sinais.md`.
2. **`/revisar`** cruza os sinais com o `CLAUDE.md`, as skills e as lições, e classifica cada proposta num nível de risco. As `review` passam por um [[Agente - Subagente de contexto limpo]] que tenta refutá-las.
3. **O dono** responde "aplica 1 e 3".

## Os três níveis

| Nível | O que muda | Quem aplica |
|---|---|---|
| `auto` | Conhecimento versionado: lição nova no cofre, ligações do cofre, Suposição → Pendência | Ele mesmo, com commit |
| `review` | Comportamento: `CLAUDE.md`, skills, qualquer mudança na memória, modelos da [[Decisao - D-08 Opus decide e Sonnet executa]], executor do braçal | Proposta com diff, espera o OK |
| `manual` | Travas: `settings.json`, ganchos, `pre-push`, `portao.ps1` | Nunca escreve o diff, só aponta |

Uma proposta só é `auto` se só tocar o cofre e as listas do `ESTADO.md`, só acrescentar ou corrigir com evidência — sem reescrever uma Decisão ou Regra que já existe —, e não contradisser nenhuma Decisão ou Regra. Falhou em um, vira `review`.

**A memória não entra no `auto`.** Ela mora em `~/.claude/projects/.../memory/`, fora do git: o que for escrito lá não se desfaz com `git revert`, e lição na memória muda o comportamento de toda sessão. Até a memória ter controle de versão (proposta 2 da revisão de 2026-10-23), mudança nela é `review`.

## A escada

Erro que volta mostra que o degrau de baixo não bastou:

1. Primeira vez → lição: `auto` no cofre, `review` se for para a memória
2. Voltou com a lição escrita → regra no `CLAUDE.md` (`review`)
3. Voltou com a regra escrita → mecanismo, gancho ou permissão (`manual`)

É a [[Decisao - D-07 Travas no harness e nao em script]] — política e mecanismo — virando processo.

## O que ele procura

Correções do dono (o sinal mais forte), erro repetido, erro que já tinha lição, mensagem reenviada depois de interrupção, pergunta repetida, saída de ferramenta enorme ([[Regra - Contexto e dinheiro]]), Suposição derrubada, portão desistindo, falha do braçal por executor.

## Limites

- No máximo 5 propostas `review` por revisão, pela recorrência.
- `revisoes/` fica fora do git: tem trechos de conversa.
- As duas primeiras revisões são disparadas à mão; depois, semanal por tarefa agendada.
- O `auto` só é reversível porque o cerebronb virou repositório git local — ver [[Decisao - D-04 Reversivel e automatico]].
- O `--marcar` grava a hora em que os sinais foram **gerados**, não a hora em que a revisão terminou: o que acontece durante a revisão entra na próxima. Sem uma geração antes, ele recusa.

## Depende de

As transcrições. O `revisar.py` lê duas fontes: a pasta onde o Claude Code guarda as sessões do projeto — derivada do lugar do script, `D:\CerebroNB` → `~/.claude/projects/D--CerebroNB` — e a cópia em `conversas/` que o `backup-conversa.ps1` faz. Desde 2026-10-24 o projeto mora em `D:\CerebroNB`, onde as sessões abrem, e os ganchos valem (o portão já disparou). Ver [[Licao - Gancho so vale na pasta onde a sessao abre]] e [[Licao - Caminho tem mais de uma grafia]].

## Ligações

[[Peca - Ciclo de trabalho]] · [[Peca - Estado e pendencias]] · [[Regra - Toda falha vira licao]]
