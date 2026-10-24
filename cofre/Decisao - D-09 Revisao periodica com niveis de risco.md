# D-09 — Revisão periódica com níveis de risco

#decisao · 2026-10-23

## Contexto

O dono quis usar o [OpenJarvis](https://github.com/open-jarvis/OpenJarvis) para aprimorar o Cérebro. Lido o repositório: é um framework de assistente local-first que **não treina pesos** — o LoRA está como "v2, manual" e o roteador GRPO é um stub. O que ele aprende de verdade, a partir de traces de uso, é qual modelo usar para cada tipo de pergunta e como ajustar prompts e configuração; e um modelo "professor" na nuvem edita o "aluno" local em três níveis de risco: `auto`, `review`, `manual`.

Instalado como cérebro, ele não cabe: foi feito para modelos locais e esta máquina tem 7,9 GB de RAM e uma Radeon RX 570 de 4 GB; não usa a assinatura do Claude Pro (fala com a Anthropic por chave de API, cobrada); e concorre com o CerebroNB em vez de somar, desfazendo a [[Decisao - D-01 Um plano Pro no lugar de quatro contas]] e a [[Decisao - D-02 OmniRoute fora do caminho critico]].

## Decisão

Trazer **as duas ideias**, sem instalar nada:

1. **Edição de si mesmo por nível de risco** — a [[Peca - Revisao periodica]]: o Cérebro lê as próprias transcrições e propõe mudanças em `auto`, `review` e `manual`.
2. **Roteamento pelo histórico** — fica como sinal coletado (falha do braçal por executor), e só vira proposta `review` quando houver dados.

## Motivo

A auto-edição em níveis é a [[Decisao - D-04 Reversivel e automatico]] aplicada ao próprio Cérebro: o conhecimento **do cofre**, que é versionado, é reversível e entra sozinho; comportamento espera o dono; travas nunca são reescritas pelo que elas protegem. A memória fica fora do `auto`: mora fora do git, então o que se escreve nela não se desfaz com `git revert` — e lição na memória já é comportamento, porque vale em toda sessão. E as transcrições já existiam — o "trace" do OpenJarvis, aqui, é o que o Claude Code grava de graça.

## O que ficou de fora, e por quê

| Do OpenJarvis | Por que não |
|---|---|
| Modelo local | O hardware não sustenta modelo útil para código e julgamento |
| Banco de traces em SQLite | As transcrições `.jsonl` já são o registro; o `revisar.py` lê direto |
| DSPy | Otimização automática de prompt, sem o dono no meio — é o oposto do nível `review` |
| Roteador aprendido automático | Com dois modelos e uma regra clara (D-08), não há o que aprender; o braçal tem zero rodadas |

## Consequências

- O cerebronb virou **repositório git local**, sem remoto: é o que torna o `auto` reversível — e por isso o `auto` só escreve onde o git alcança.
- `revisoes/` fora do git, porque contém trechos de conversa.
- A [[Regra - Toda falha vira licao]] ganha uma segunda chance: lição que não foi escrita na hora aparece na revisão.

## Ligações

[[Peca - Revisao periodica]] · [[Decisao - D-05 Revisao por sessao limpa]] · [[Decisao - D-08 Opus decide e Sonnet executa]]
