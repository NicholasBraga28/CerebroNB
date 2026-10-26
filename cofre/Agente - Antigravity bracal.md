# Antigravity — o braçal

#agente

O **Antigravity CLI** (`agy`, do Google) roda o trabalho de volume do Cérebro: reescrita em massa, fixtures, limpeza nível lint, tradução, leitura ampla. O modelo é o **Claude Opus 4.6**, fixo, e o custo sai da assinatura Google do dono, não da cota do Claude Pro ([[Decisao - D-10 Bracal so com modelos escolhidos]]).

## Como entra

O [[Agente - Claude Pro coordenador]] escreve o enunciado e despacha pelo [[Peca - Despachante bracal]] (`bracal.ps1`). O trabalho acontece numa worktree git limpa, fora da `main`, com ambiente de lista branca. O que ele entrega é insumo: o coordenador confere, testa, revisa e commita.

## O que ele não faz

- **Não roda comandos:** testes, git e instalação ficam com o coordenador, porque o terminal é negado no modo sem interação.
- **Não lista pastas:** o enunciado cita cada arquivo pelo nome.
- **Não lê a entrada padrão:** o pedido vai inteiro no `-p`.
- **Não decide nem commita.**

Se falhar, voltar vazio ou nem iniciar, a tarefa volta para o coordenador, e a falha vai para `aprendizado/bracal-falhas.jsonl`, que a revisão periódica lê.

## No painel

Enquanto uma rodada roda, o nó dele pulsa no grafo. A energia sai do Claude, passa por ele e acende o projeto da worktree, e a raia *Em execução* mostra o cartão com o relógio. O sinal vem do `inicio.json` que o `bracal.ps1` grava ao começar ([[Peca - Painel]]).

## Ligações

[[Agente - Gemini Pro auxiliar]] · [[Agente - OmniRoute faixa bracal]] · [[Regra - Nenhum agente le credencial]] · [[Pendencia - Bracal sem executores]]
