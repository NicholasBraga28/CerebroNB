# Retomar

Para continuar o trabalho se o contexto se perder. Um arquivo, sobrescrito a cada vez — como o `ESTADO.md`, mas escrito para uma sessão nova que não sabe nada.

**Atualizado:** 2026-10-24 — o CerebroNB foi movido para `D:\CerebroNB` pela sessão principal (`85880643`)
**Escrito antes por:** "Revisão periódica do CerebroNB: criar e rodar a 1ª" (`991e5039`), fork da sessão principal

## Como retomar

1. Abra uma sessão nova **em `D:\CerebroNB`**. Desde 2026-10-24 o projeto mora ali, então ela carrega o `CLAUDE.md`, as skills, as travas e a memória (`~/.claude/projects/D--CerebroNB/memory/`).
2. Diga: *"Leia `D:\CerebroNB\RETOMAR.md` e o `ESTADO.md` e continue de onde parou."*
3. Ou retome a própria sessão pela barra lateral do app, se ela ainda existir.

## O que é o CerebroNB, em 5 linhas

Coordenador de IA do Nicholas na versão enxuta: **Claude Pro** coordena (Opus decide e desenha, Sonnet roda o ciclo), **Gemini Pro** auxilia sem a última palavra, **OmniRoute** faz braçal fora do caminho crítico. Regra-mãe: *reversível é automático, irreversível espera* — push só com OK citando o hash. Toda falha vira lição (erro, causa, regra, como conferir). Mora em `D:\CerebroNB` (git local, sem remoto). Mapa completo: `cofre/00 Mapa.md`.

## O que esta sessão fez

- **`revisar.py`** — reduz as transcrições do Claude Code a sinais, sem IA. Python stdlib. `python -I revisar.py --autoteste` passa.
- **Skill `/revisar`** em `.claude/skills/revisar/` — classifica propostas em `auto`, `review` e `manual`, com a escada lição → regra → mecanismo.
- **Docs:** seção "Revisão" no `CLAUDE.md`, `cofre/Peca - Revisao periodica.md`, `cofre/Decisao - D-09 ...`, linha no `LEIAME.md`.
- **Primeira revisão rodada** com as transcrições do dia: `revisoes/2026-10-23-sinais.md` (sinais) e `revisoes/2026-10-23.md` (propostas, achados e o que foi aplicado). Marcador gravado em `revisoes/.ultima`.
- **Commit `df81847`** — só o nível `auto` da revisão.

## Esperando o dono, nesta ordem

1. **~~Achado A — as sessões abrem fora da pasta do CerebroNB.~~ Resolvido em 2026-10-24:** o dono liberou a escrita no `D:` e o projeto inteiro foi para `D:\CerebroNB`, que é onde as sessões já abriam e onde a memória já estava. **Falta só confirmar** numa sessão nova: a lista de skills mostra `decidir`, e ao fim da sessão `conversas/` ganha um `.jsonl`.
2. **Proposta 1 — "premissa de plano" vira "premissa de ambiente"** (memória). **Adiada pelo dono para poupar contexto, não recusada.** O diff está pronto em `revisoes/2026-10-23.md`, já com os ajustes do atacante.
3. **Proposta 2 — versionar a pasta da memória com git.** Já pode andar: com o achado A resolvido, a memória fica em `~/.claude/projects/D--CerebroNB/memory/` para sempre.
4. **Achado B — gancho `PostToolUse`** que lembre "lição antes do conserto" quando uma ferramenta falha. É gancho, decisão do dono.
5. **Commit da infraestrutura da revisão** — `revisar.py`, `.claude/skills/revisar/`, `CLAUDE.md`, `LEIAME.md`, `cofre/00 Mapa.md`, `cofre/Peca - Desenho do CerebroNB.md`, `cofre/Peca - Revisao periodica.md`, `cofre/Decisao - D-09 ...`. Ficaram fora do commit de propósito: pelo ciclo, código novo passa por revisão de contexto limpo (`/atacar` ou `/code-review`) antes. Arquivos nomeados, nunca `git add -A`.

Atenção: com as travas ligadas, o **portão** vai cobrar o commit do item 5 ao fim dos turnos até ele sair.

As outras pendências do projeto (teto de Opus no Pro, duração da sessão na Pausa, links do perfil do GitHub) estão no `ESTADO.md`.

## Outras frentes do mesmo dia

- **Painel React** (`painel/`, sessão `4e788795`): pronto e conferido na tela. Rodar com `cd painel` e `npm run dev`; abre em http://127.0.0.1:8765.
- **Mod do Cérebro** — painel lateral no app inspirado no do amigo que ensina o processo: OK pendente, RAM livre, últimas execuções do braçal, últimos commits. Carregou e o dono viu funcionando. O código mora em `mods/cerebro/` (marketplace local `cerebronb`). Instala-se uma vez pelo app: + ao lado da caixa de mensagem › Plugins › Add marketplace com `D:\CerebroNB\mods\cerebro` › Add plugin `cerebro`.
- **OpenJarvis:** avaliado e **não instalado**. Ficaram duas ideias, a revisão por nível de risco (feita) e o roteamento pelo histórico (espera dados do braçal). Ver D-09.

## Armadilhas que a próxima sessão precisa saber

- O resto do `D:` continua só leitura para o usuário: o disco veio de outra instalação do Windows. Só `D:\CerebroNB` foi liberado, pelo SID da conta.
- Uma sessão que tenha começado **antes** da mudança (2026-10-24) não carregou o `CLAUDE.md`, as skills nem as travas: nela, trabalhe como se as travas valessem (push só com OK citando o hash, nunca `git add -A`, nunca ler `.env`).
- O Bash come barra invertida: troca de texto com `\` vai pelo Edit, não por `sed` (memória `armadilhas-das-ferramentas`).
- PowerShell 5.1: `.ps1` só ASCII, sem `2>$null` em executável nativo, sem `@()` em lista genérica. Detalhes na memória `powershell-5-armadilhas`.
- Write/Edit exigem Read nesta conversa — arquivo copiado ou mexido por outra sessão conta como não lido.
- Outras sessões podem estar editando os mesmos arquivos: commit só do que você mudou, com os nomes.

## Onde está cada coisa

| O quê | Onde |
|---|---|
| Projeto | `D:\CerebroNB\` (git local, sem remoto) |
| Mod do painel lateral | `mods/cerebro/` |
| Regras do Cérebro | `CLAUDE.md` |
| Estado e pendências | `ESTADO.md` |
| Cofre Obsidian | `cofre/` — comece por `00 Mapa.md` |
| Revisões | `revisoes/` (fora do git) |
| Memória | `C:\Users\nicho\.claude\projects\D--CerebroNB\memory\` |
| Transcrições do dia | `C:\Users\nicho\.claude\projects\D--CerebroNB\*.jsonl` |
