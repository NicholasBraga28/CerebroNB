# OmniRoute — faixa braçal

#agente

[cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute) — gateway local, MIT, em `localhost:20128/v1`. Um endpoint, catálogo de 375 provedores (cerca de 150 com camada grátis), ~1.400 modelos. Rotas explícitas por modelo ou "combo", ou `auto` com pontuação em 16 fatores, 20 estratégias e failover em quatro camadas.

## O veredito

**Substitui os trabalhadores do Cérebro original, não o coordenador.** O papel que `codex-1`, `codex-3` e o Cursor tinham — implementar sob enunciado, numa worktree, sem decidir nada — é exatamente o que ele faz, e de graça.

Entra pelo [[Peca - Despachante bracal]], chamado por fora. Nunca na frente do [[Agente - Claude Pro coordenador]].

## Por que fora do caminho crítico

Ver [[Decisao - D-02 OmniRoute fora do caminho critico]]. Em resumo: compressão de contexto que envelhece turnos antigos, fidelidade de tool use e cache não tratadas no README, e uma seção "Stealth" com impersonação de fingerprint TLS.

## O mérito que combina com o Pro

O nome do repositório é "never stop coding". É **dispositivo de continuidade** para o que não exige julgamento enquanto a janela do Claude reseta. Não confunda com resolver a cota do coordenador — isso só o plano resolve, ou fazer menos por sessão.

## Ressalvas medidas, não acreditadas

O teto de tokens é estimativa agregada de terceiros e declaradamente não garantido; o "zero accuracy loss" se apoia em um exemplo antes/depois; há link de afiliado no README; e provedores marcados `tos: avoid` ficam fora do `auto` por padrão.

## Instalado em 2026-10-26

- **Versões:** OmniRoute 3.8.52, pelo npm. O pacote aponta para `diegosouzapw/OmniRoute`, o mesmo autor da imagem Docker que o README cita. Ele veste o Gemini CLI 0.65.0.
- **Escuta na rede sem pedir chave, por padrão:** `0.0.0.0`, sem exigir chave de API. O próprio código avisa (GHSA-wmgv-ph3p-rv57) que qualquer aparelho da rede gastaria a cota das contas conectadas. Por isso ele sobe só pelo `subir-omniroute.ps1`, que fixa `OMNIROUTE_SERVER_HOST=127.0.0.1`. Conferido na porta: escuta só em `127.0.0.1`.
- **Nesta máquina não pede chave**, então o ambiente de lista branca do `bracal.ps1` continua sem credencial nenhuma.
- **`omniroute run gemini`** roda o Gemini numa pasta de configuração temporária (`GEMINI_CLI_HOME`), sem tocar no login do dono, e tira do ambiente do filho dezenas de variáveis, inclusive as do Claude Code.
- **Nunca rodar `omniroute auth`**: ele exporta as credenciais dos provedores decifradas, em texto puro.
- **Parado desde 2026-10-26**, por decisão do dono: o braçal é o Gemini Pro direto. Pelo OmniRoute, a Qoder não passa ferramentas para o modelo, e os modelos fortes da OpenCode Zen são pagos. Ele volta com uma lista de modelos refeita ([[Decisao - D-10 Bracal so com modelos escolhidos]]).

## Ligações

[[Regra - Nenhum agente le credencial]] · [[Peca - Ciclo de trabalho]]
