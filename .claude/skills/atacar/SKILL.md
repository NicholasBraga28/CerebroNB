---
name: atacar
description: Tenta refutar o que acabou de ser feito — um diff, um desenho, uma decisão. Lança um subagente de contexto limpo que só recebe o material, sem a justificativa de quem produziu. Use antes de commitar algo não trivial, quando o portão do Stop pedir, ou para atacar uma ideia fora do ciclo.
---

# Atacar

Quem implementa não julga. Esta skill existe para que o julgamento não venha de quem tem o viés de ter escrito.

## Como rodar

**Contexto limpo**, não a própria sessão. O revisor recebe só o material — o diff, o trecho, a proposta — e **não** recebe por que foi feito assim. A justificativa é exatamente o que contamina a revisão.

**Primeiro no Antigravity** ([[Decisao - D-11 Antigravity como agente de suporte]]): a revisão sai da cota Google, não da do Claude.

1. **Worktree descartável no commit revisado**, fora da `main`, para ele ler os arquivos inteiros: `git worktree add <scratchpad>/rev-<hash> -b rev/<hash> <hash>`. O que não está commitado não aparece nela: commite antes (é reversível) ou cole o trecho no pedido.
2. **Pedido em `execucoes/pedido-rev-<hash>.md`** (fora da worktree, para ela seguir limpa):
   - "Você revisa sem ter escrito. Não edite nada.";
   - a lista do que procurar, abaixo;
   - o diff (`git diff <base>..<hash>`), até ~20 mil caracteres. Se for maior, os arquivos mudados pelo nome e só os trechos de risco;
   - o Fechamento: cada achado com `arquivo:linha`, o caso concreto que falha e a gravidade. "Nenhum achado" também vale.
3. **Despache:** `bracal.ps1 -Pedido <pedido> -Worktree <worktree> -Modelo claude-sonnet-4-6 -TimeoutMin 15`.
4. **Confira o `meta.json`:** `limpo: true`. Revisor que editou arquivo foi além do pedido.
5. **Limpe:** `git worktree remove` e `git branch -D rev/<hash>`. O ramo não tem commit próprio, então nada se perde.

Se o `agy` falhar, voltar vazio ou nem iniciar, a revisão volta para um **subagente Sonnet** do Claude, com o mesmo material. Um por vez: fan-out é exceção, e esta é a exceção que vale.

## O que o atacante procura, nesta ordem

1. **Erro de correção** — entrada que quebra, caso de borda, estado concorrente, erro engolido.
2. **Perda de dado** — o que não volta depois de acontecer.
3. **Fronteira de confiança** — validação que falta onde entra coisa de fora, credencial que vaza, permissão ampla demais.
4. **Acessibilidade e regra de negócio** — o que foi simplificado para o diff caber.
5. **Contradição com o registro** — faz diferente do que `cofre/Decisao - ...` decidiu, sem dizer que está mudando a decisão.

Não é revisão de estilo. Se o achado é gosto, não é achado.

## A regra que dá valor ao resultado

**Achado só vale verificado.** Quem acusa não confirma: cada achado vai para um verificador que tenta **refutá-lo**, e o que sobra é o que você relata. Um revisor falível aumenta a lista de candidatos, não a lista de verdades.

O verificador é você, lendo só as linhas citadas e tentando montar o caso que falha. Achado que pede rodar código, rode. Achado que você não consegue refutar nem confirmar vai para uma segunda opinião com `-Modelo gemini-3.8-flash-high`, outra família de modelos, que recebe o achado e tenta derrubá-lo.

Relate: o que sobrou, por que sobrou, e o caso concreto que falha. Achado sem caso concreto que falha é palpite.

## Quando não precisa desta skill

O portão do `Stop` já dispara a revisão sozinho no fim do turno. Use `/atacar` para atacar algo **fora** do ciclo: uma ideia, um desenho, uma decisão antiga.

## Achou erro de verdade?

Vira lição, na hora — erro, causa, regra, como conferir. Regra do CerebroNB, no `CLAUDE.md`.
