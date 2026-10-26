# Retomar

Para uma sessão nova que não sabe nada. Um arquivo, sobrescrito a cada vez que uma tarefa fecha — o `ESTADO.md` diz onde a tarefa está; este diz como pegar o fio.

**Atualizado:** 2026-10-26, pela sessão principal (`85880643`), depois do conserto do backup.

## Como retomar

1. Abra uma sessão nova **em `D:\CerebroNB`**. Ela carrega sozinha o `CLAUDE.md`, as regras globais (`regras-globais.md`, importado pelo `~/.claude/CLAUDE.md`), as skills, as travas e a memória.
2. Diga: *"Leia o `RETOMAR.md` e o `ESTADO.md` e continue de onde parou."*
3. Uma tarefa por sessão: terminou, reescreva o `ESTADO.md` e este arquivo, e abra outra sessão para o próximo assunto.

## O que é o CerebroNB, em 5 linhas

Coordenador de IA do Nicholas: **Claude Pro** coordena (Opus decide e desenha, Sonnet roda o ciclo), **Gemini Pro** auxilia sem a última palavra, **OmniRoute** faz braçal fora do caminho crítico (os dois ainda não instalados). Regra-mãe: *reversível é automático, irreversível espera* — push só com OK citando o hash. Toda falha vira lição (erro, causa, regra, como conferir). Mora em `D:\CerebroNB` (git local, sem remoto); os projetos ficam em `projetos/`. Mapa completo: `cofre/00 Mapa.md`.

## Já funciona, conferido

- Regras, skills (`decidir`, `atacar`, `bracal`, `revisar`, `projeto`), travas e memória carregando em sessão nova; regras globais vindo do Cérebro.
- Portão no fim do turno; `pre-push` no repositório do Cérebro, testado contra remoto descartável.
- Painel React (`cd painel` e `npm run dev`, abre em http://127.0.0.1:8765) e mod do painel lateral instalado a partir do D: (`/cerebro` abre).
- `projetos/` com os dois projetos do `C:` por junção; tipo **Técnica** no cofre (22 notas, ligadas aos projetos); skill `/projeto`.
- Revisão periódica: `revisar.py` + `/revisar`, revisados em contexto limpo.

## Em aberto, nesta ordem

1. **Ver o backup disparar sozinho** — consertado em 2026-10-26 (agora também no fim de cada turno). Conferir: depois de um turno, `conversas/sessao-<id>.jsonl` com o horário daquele turno.
2. **Braçal** — instalar o Gemini CLI e o OmniRoute; depois, primeiro despacho só de leitura.
3. **Segunda revisão** — `/revisar` (a última foi em 23/10). Da primeira, ainda esperam o dono: proposta 1 (adiada), proposta 2 (memória sob git, já liberada) e achado B (gancho que lembra a lição). Tudo em `revisoes/2026-10-23.md`.
4. **Portão nos projetos** — hoje ele só vigia o git do Cérebro. É trava: decisão do dono.
5. **`pre-push` no `reservas-massagem`**, e o primeiro `/projeto` de verdade (bom teste: clonar o `JAVA-CP-1.2`).
6. **Teto de Opus** (`/usage`), destino do backup no Drive, e as duas pendências dos projetos (duração da sessão na Pausa, links do perfil).

## Armadilhas que a próxima sessão precisa saber

- Caminho do Windows ou texto com `\` nunca passa por `sed`, heredoc ou `printf` no Bash — vai pelo Edit ou é montado em Python. É regra no `CLAUDE.md`.
- PowerShell 5.1: `.ps1` só ASCII, sem `2>$null` em executável nativo, sem `@()` em lista genérica (memória `powershell-5-armadilhas`).
- Write/Edit exigem Read nesta conversa — arquivo copiado ou mexido por outra sessão conta como não lido.
- Junção em `projetos/` se desfaz com `cmd /c rmdir`, **nunca** apagando a pasta (pode apagar o projeto de verdade).
- O resto do `D:` é só leitura para o usuário (o disco veio de outra instalação do Windows); só `D:\CerebroNB` foi liberado.
- `TaskStop` não mata o servidor que a tarefa subiu: conferir a porta depois de parar.

## Onde está cada coisa

| O quê | Onde |
|---|---|
| Regras do Cérebro / regras globais | `CLAUDE.md` / `regras-globais.md` |
| Estado e pendências | `ESTADO.md` |
| Cofre Obsidian | `cofre/` — comece por `00 Mapa.md` |
| Projetos e índice | `projetos/`, `projetos/INDICE.md` |
| Mod do painel lateral | `mods/cerebro/` |
| Backups de conversa | `conversas/` (fora do git) |
| Revisões | `revisoes/` (fora do git) |
| Memória | `C:\Users\nicho\.claude\projects\D--CerebroNB\memory\` |
| Transcrições originais | `C:\Users\nicho\.claude\projects\D--CerebroNB\*.jsonl` |
