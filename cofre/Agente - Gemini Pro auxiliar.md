# Gemini Pro — auxiliar

#agente

Assinatura que você já paga. Entra pelo **login da conta Google**, não por chave de API — chave é token medido, fora do plano.

## O papel

Auxilia, **inclusive em código**, mas nunca com a última palavra. O que ele produz é insumo: passa pelo coordenador e não vai direto para commit. É o que "com cuidado" significa na prática.

Onde rende mais, por não ser código:

- Ler e resumir material grande
- Redigir o enunciado da tarefa antes de gastar Claude nela
- Documentação e lições
- Pré-mortem e red team em prosa
- Caçar documentação

> No Cérebro original isso era uma fatia boa do que queimava o coordenador. Passar para cá é alívio real de cota.

## O ajuste feito no desenho

O `gemini-revisar.ps1` do Cérebro original era "revisor Gemini **por chave**". Virou login, dentro do [[Peca - Despachante bracal]], com worktree só leitura, sem `.env`, sem push, sem credencial no ambiente.

## Ligações

[[Decisao - D-03 Gemini auxilia e nunca decide]] · [[Regra - Nenhum agente le credencial]]
