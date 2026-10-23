# D-02 — OmniRoute fora do caminho crítico

#decisao · 2026-10-23

## Contexto

A pergunta era se o [[Agente - OmniRoute faixa bracal]] podia substituir os múltiplos agentes do Cérebro original.

## Decisão

Sim para os **trabalhadores**, não para o **coordenador**. Ele entra pelo [[Peca - Despachante bracal]], chamado por fora, e nunca na frente da sessão do Claude Code.

## Motivo

Três, em ordem de peso:

1. **Compressão de contexto.** Ele tem modo que faz sumarização e envelhecimento progressivo dos turnos antigos, e dedup entre turnos. Preserva bloco de código byte-perfect — e o que se perde é a instrução dada 40 turnos atrás. Num Cérebro em que decisão vem do registro, isso é corrupção silenciosa do registro.
2. **Fidelidade de tool use e cache não são tratadas no README.** Metade do desenho é disciplina de ferramenta: worktree, hook, trava, commit só dos arquivos da rodada. Um modelo bom em código e desleixado em tool call não piora a qualidade — ele **passa por cima das travas**.
3. **Seção "Stealth" com impersonação de fingerprint TLS (JA3/JA4)**, lista `tos: avoid`, e aviso de que provedor sem chave pode rejeitar cliente de terceiro. É ferramenta cujo desenho inclui driblar detecção de cliente. Num sistema cuja razão de existir é trava e auditoria, isso na frente do coordenador contradiz o projeto — e o risco é de conta.

## O descasamento de fundo

O valor dele é agregar free tiers e chaves de API. Isso não faz a sua assinatura render mais: **troca a sua assinatura pelo pool de graça dos outros.** Nada no README diz que o Claude Pro pode ser uma rota — ele só *lê* a cota do Claude para mostrar na bandeja.

## Consequência

Roteamento entre modelos Claude continua nativo (parâmetro do subagente). Roteador externo só reapareceria para um terceiro fornecedor sem assinatura dele — e aí o preço é medido.

## Ligações

[[Decisao - D-03 Gemini auxilia e nunca decide]] · [[Regra - Nenhum agente le credencial]]
