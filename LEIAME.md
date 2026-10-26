# CerebroNB

Coordenador de IA na versão enxuta: um **Claude Pro** coordena (Opus decide e desenha, Sonnet roda o ciclo), Gemini Pro e OmniRoute auxiliam fora do caminho crítico, as travas vivem no harness em vez de em script, e um portão no `Stop` não deixa o turno acabar com mudança não commitada.

As regras estão no [CLAUDE.md](CLAUDE.md), lido em toda sessão. O raciocínio por trás delas está no cofre.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `CLAUDE.md` | As regras duras: autonomia, travas, ciclo, lição aprendida |
| `.claude/settings.json` | `permissions.deny` com as travas e os ganchos `Stop`, `PreCompact`, `SessionEnd` |
| `hooks/pre-push` | Push só com `CEREBRO_OK=<hash>`. Instalar em cada repo que o Cérebro tocar |
| `portao.ps1` | Gancho `Stop`: bloqueia o fim do turno com mudança não commitada, teto de 2 tentativas |
| `bracal.ps1` | Despacha uma tarefa para um executor externo, em worktree, com ambiente de lista branca |
| `testar.ps1` | Roda a suíte e imprime só o que falhou |
| `backup-conversa.ps1` | Copia a transcrição para `conversas/`: no fim de cada turno, um espelho por sessão (pula se nada mudou); no `PreCompact` e no `SessionEnd`, uma foto com data |
| `ESTADO.md` | Onde a tarefa está, pendências e suposições. Reescrito por gancho |
| `painel.ps1` | Lê o cofre, o `ESTADO.md` e as execuções do braçal e gera `painel/public/dados.json` |
| `revisar.py` | Revisão periódica, parte sem IA: reduz as transcrições a sinais em `revisoes/<data>-sinais.md`. `--autoteste` confere a si mesmo |
| `painel/` | Painel em React + Vite: o grafo do cofre no centro e as tarefas pendentes, em execução e concluídas embaixo |
| `cofre/` | Cofre Obsidian: projetos, técnicas, conceitos, decisões, regras, lições, pendências |
| `projetos/` | Todos os projetos, cada um com o próprio git; `projetos/INDICE.md` lista todos. Os que já existiam fora entram por junção |
| `regras-globais.md` | As regras globais do dono (organização de pastas, índice). Importado pelo `~/.claude/CLAUDE.md`, então vale em toda sessão |

Skills em `.claude/skills/`: `decidir`, `atacar`, `bracal`, `revisar`, `projeto`.

## Instalar

1. **Ganchos:** o `settings.json` aponta para os `.ps1` por caminho absoluto. Se mover a pasta, ajuste os três caminhos.
2. **pre-push**, em cada repositório de trabalho:
   `cp hooks/pre-push <repo>/.git/hooks/pre-push && chmod +x <repo>/.git/hooks/pre-push`
3. **Backup:** troque `$Destino` no `backup-conversa.ps1` pelo seu caminho do Drive. O padrão é local, de propósito.
4. **Primeiro despacho:** tarefa só de leitura num repositório de brinquedo, conferir `meta.json` e Fechamento. Só depois liberar escrita.

## Painel

```
cd painel
npm install
npm run dev
```

Abre em http://127.0.0.1:8765. O servidor roda o `painel.ps1` sozinho a cada recarga de dados (no máximo a cada 5 s) e a página busca de novo a cada 15 s — não precisa de outro processo vigiando. O `npm install` só é preciso na primeira vez.

No grafo: arraste para girar, role para aproximar, clique numa nota para ver o resumo e as ligações, e **Abrir no Obsidian** abre a nota no cofre. Esc fecha. A busca com Enter seleciona a nota mais ligada que casar.

## Cofre

Obsidian → **Abrir pasta como cofre** → `cofre`. Depois, em *Configurações › Aparência › Snippets de CSS*, ligue `cores`. As cores do grafo já vêm em `cofre/.obsidian/graph.json`.

Comece por `cofre/00 Mapa.md`.

## Onde isto mora

`D:\CerebroNB`, desde 2026-10-24. As sessões do Claude Code abrem aqui, então o `CLAUDE.md`, as skills e as travas valem em toda sessão nova. O resto do `D:` é só leitura para o usuário — ver `cofre/Pendencia - Permissao de escrita no D.md`.

## Mod do painel lateral

`mods/cerebro/` — painel ao lado do chat com OK pendente, RAM livre, últimas execuções do braçal e últimos commits. Instala uma vez pelo app: **+** ao lado da caixa de mensagem › **Plugins** › **Add marketplace** com `D:\CerebroNB\mods\cerebro` › **Add plugin** `cerebro`. Depois, `/cerebro` reabre o painel.
