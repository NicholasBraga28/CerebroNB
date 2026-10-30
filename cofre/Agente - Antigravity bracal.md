# Agente suporte Antigravity

#agente

O **Antigravity CLI** (`agy`, do Google) é o agente de suporte do Claude: entra em cada tarefa em que poupa cota do Claude Pro, não só no volume ([[Decisao - D-11 Antigravity como agente de suporte]]). O custo sai da assinatura Google do dono.

## O que ele faz

| Papel | Modelo |
|---|---|
| Rascunho de código, teste ou texto; volume (reescrita em massa, fixtures, lint, tradução) | `claude-opus-4-6-thinking`, o padrão |
| Leitura e resumo de arquivo grande ou de muitos arquivos | `claude-sonnet-4-6` |
| Revisão de contexto limpo (`/atacar`), no lugar do [[Agente - Subagente de contexto limpo]] | `claude-sonnet-4-6` |
| Segunda opinião de outra família de modelos | `gemini-3.8-flash-high` |

## Como entra

O [[Agente - Claude Pro coordenador]] escreve o enunciado e despacha pelo [[Peca - Despachante bracal]] (`bracal.ps1`, com `-Modelo` para o papel). O trabalho acontece numa worktree git limpa, fora da `main`, com ambiente de lista branca. O que ele entrega é insumo: o coordenador confere, testa, verifica cada achado e commita.

## O que ele não faz

- **Não roda comandos:** testes, git e instalação ficam com o coordenador, porque o terminal é negado no modo sem interação.
- **Não lista pastas:** o enunciado cita cada arquivo pelo nome.
- **Não lê a entrada padrão:** o pedido vai inteiro no `-p`.
- **Não decide nem commita.**

Se falhar, voltar vazio ou nem iniciar, a tarefa volta para o coordenador, e a falha vai para `aprendizado/bracal-falhas.jsonl`, que a [[Peca - Revisao periodica]] lê.

## No painel

Enquanto uma rodada roda, o nó dele pulsa no grafo. A energia sai do Claude, passa por ele e acende o projeto da worktree, e a raia *Em execução* mostra o cartão com o relógio. O sinal vem do `inicio.json` que o `bracal.ps1` grava ao começar ([[Peca - Painel]]).

## Ligações

[[Decisao - D-11 Antigravity como agente de suporte]] · [[Decisao - D-10 Bracal so com modelos escolhidos]] · [[Agente - Subagente de contexto limpo]] · [[Decisao - D-05 Revisao por sessao limpa]] · [[Peca - Portao de revisao]] · [[Regra - Contexto e dinheiro]] · [[Agente - Gemini Pro auxiliar]] · [[Agente - OmniRoute faixa bracal]] · [[Regra - Nenhum agente le credencial]] · [[Pendencia - Bracal sem executores]]
