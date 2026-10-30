---
name: bracal
description: Escreve o enunciado e despacha para o agente de suporte (o Antigravity CLI, com o modelo do papel) pelo bracal.ps1, numa worktree com ambiente limpo. Use em toda tarefa em que ele poupe cota do Claude — leitura e resumo de arquivos, rascunho de código ou texto, volume (reescrita em massa, fixtures, lint, tradução) e a revisão de contexto limpo do /atacar. Nunca para decisão nem para o diff final.
---

# Braçal — o agente de suporte

O que gasta cota e não é decisão vai para fora; julgamento fica com você. Quem decide qual é qual é você, no passo 2 do ciclo, **em toda tarefa**, não só nas grandes ([[Decisao - D-11 Antigravity como agente de suporte]]).

## O que vai para ele, e com qual modelo

| Papel | `-Modelo` |
|---|---|
| Rascunho de código, teste ou texto; volume (reescrita em massa, fixtures, lint, tradução) | `claude-opus-4-6-thinking` (padrão) |
| Leitura e resumo: arquivo grande, muitos arquivos, um repositório que você ainda não conhece | `claude-sonnet-4-6` |
| Revisão de contexto limpo, pela skill `/atacar` | `claude-sonnet-4-6` |
| Segunda opinião de outra família de modelos | `gemini-3.8-flash-high` |

A conta é simples: se você ia ler mais que uns poucos arquivos ou escrever mais que um trecho, peça a ele e leia só o resultado.

## O que nunca é

Decisão de arquitetura, mudança de contrato, qualquer coisa em fronteira de confiança, e o diff final sem revisão. O que o executor produz é **insumo**.

## O enunciado

Arquivo `.md`, nunca argumento solto na linha de comando. Sempre com:

1. **Contexto** — o que é o projeto, onde o código mora, o que já existe.
2. **A tarefa**, em uma frase, e os arquivos exatos que ela pode tocar.
3. **Regras duras** — não tocar em outro arquivo, não instalar dependência, não commitar, não dar push, não ler `.env`.
4. **Lições que valem para esta tarefa**, coladas do cofre. Consulte antes de despachar; é o que impede repetir estrago.
5. **Fechamento obrigatório** no fim da resposta: o que foi feito, os arquivos tocados, o que não conseguiu fazer e por quê.

Enunciado que diz "rode os testes" sem recortar está errado — nomeie os arquivos de teste. A suíte inteira estoura o tempo da rodada.

## Despachar

```
powershell -NoProfile -ExecutionPolicy Bypass -File D:/CerebroNB/bracal.ps1 -Pedido <pedido.md> -Worktree <worktree> [-Modelo claude-sonnet-4-6]
```

Para só ler, a worktree pode ser descartável: `git worktree add D:/wt/<nome> -b sup/<nome> HEAD`, e `git worktree remove` na volta.

A política do PowerShell aqui é `Restricted`, por isso o `Bypass`. O dono precisa ter liberado esse comando em `permissions.allow`; sem a regra, o classificador barra. Caminhos absolutos.

O script recusa o despacho, antes de rodar o executor, se a worktree:

- não for repositório git;
- estiver na `main` ou na `master`, ou for o próprio Cérebro;
- começar suja (sem isso, o `limpo` e o `tocados` mentem);
- tiver credencial na árvore (`.env`, chaves, `.npmrc`, `credentials.json` etc.);
- ou se o `agy` tiver regras "sempre permitir" salvas.

O ambiente do filho é montado por lista branca.

## O executor de hoje: `agy` (D-10, D-11)

O padrão do `bracal.ps1` é o Antigravity CLI, com o modelo fixo do papel. Escreva o enunciado para ele:

- **Cite cada arquivo pelo nome e pelo caminho.** Ele não lista pastas: listar vira comando de terminal, que é negado, e ele volta vazio.
- **Nada de "rode os testes" ou de qualquer comando:** o terminal é negado. Teste é com você, depois.
- **Até ~24 mil caracteres:** o pedido vai inteiro na linha de comando.
- Ler e escrever dentro da worktree é liberado, inclusive no modo padrão (testado). Tarefa só de leitura diz isso no enunciado, e o `limpo` do `meta.json` confere: a worktree começa limpa, então qualquer arquivo novo ou mudado aparece em `tocados`.

## Na volta

Leia o `meta.json` antes do diff: executor, minutos, código de saída, arquivos tocados. **Sem Fechamento na saída, trate como rodada incompleta** — o executor parou no meio.

**Saiu diferente de 0, `timeout`, `sem-saida` ou `nao-iniciou`:** a tarefa volta para você, o coordenador. Não troque de modelo nem tente de novo pelo braçal: o modelo de cada papel foi escolha do dono (D-10, D-11). O `bracal.ps1` já gravou a falha em `aprendizado/bracal-falhas.jsonl`, que a revisão periódica lê. Se a causa já for conhecida, vire lição na hora (erro, causa, regra, como conferir).

Depois: `testar.ps1`, revisão com `/atacar`, e só então commit. Nada do braçal vai para commit sem passar por você.

## Primeira vez com um executor

Tarefa só de leitura, num repositório de brinquedo. Confira o `meta.json` e o Fechamento. Só depois mande tarefa de escrita. Com o `agy`, isso já foi feito em 2026-10-26.
