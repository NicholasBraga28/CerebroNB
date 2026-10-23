# Despachante braçal

#peca

`bracal.ps1` — a única peça nova de verdade do CerebroNB. O que sobrou do `rodar.ps1`, com cerca de 60 linhas.

## O que faz

Recebe um enunciado e uma worktree, chama o executor externo ([[Agente - OmniRoute faixa bracal]] ou [[Agente - Gemini Pro auxiliar]]) com **ambiente de lista branca** — sem chave, sem token, sem `.env`, sem push — guarda stdout, stderr e um `meta.json` com modelo, tempo e arquivos tocados, e devolve o caminho.

**Não decide nada.** A classificação do que é braçal e do que é julgamento é do coordenador, no passo 2 do [[Peca - Ciclo de trabalho]].

## Por que não pode ser cortado

O Claude Code não chama CLI externa com ambiente limpo por conta própria. Sem esse script, o executor externo vê suas credenciais. É fronteira de confiança — a única categoria de código que o CerebroNB escreve mesmo tendo alternativa menor.

## O que vai para o braçal

Reescrita em massa, fixtures, limpeza nível lint, tradução de comentário, leitura ampla. Nunca decisão, nunca o diff final sem revisão.

## Ligações

[[Decisao - D-02 OmniRoute fora do caminho critico]] · [[Decisao - D-03 Gemini auxilia e nunca decide]] · [[Regra - Nenhum agente le credencial]]
