# CerebroNB

**Um coordenador de agentes de IA que cabe num plano Claude Pro.** O Claude decide, o Antigravity dá suporte, as travas vivem no harness e cada sessão deixa por escrito o que a próxima precisa saber.

O CerebroNB nasceu de três limites:

- **Um plano só.** Tudo roda num Claude Pro, e a cota é dinheiro: cada turno reenvia o contexto inteiro, então sessão longa e leitura à toa saem caro.
- **Quem implementa não julga.** Quem escreveu o código não pode ser quem o aprova. A revisão vem de um contexto limpo, que só vê o material, nunca a justificativa.
- **Reversível é automático, irreversível espera.** O agente commita sozinho num ramo; push, produção, pagamento e apagar dado esperam o dono, e a espera é garantida por mecanismo, não por promessa.

As regras que o Claude segue em toda sessão estão no [`CLAUDE.md`](CLAUDE.md). O raciocínio por trás de cada uma está no [cofre](cofre/00%20Mapa.md).

---

## Sumário

- [Como funciona](#como-funciona)
- [Quem faz o quê](#quem-faz-o-quê)
- [Autonomia e travas](#autonomia-e-travas)
- [As peças](#as-peças)
- [Continuidade e economia de tokens](#continuidade-e-economia-de-tokens)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Como usar](#como-usar)
- [O que não está no repositório](#o-que-não-está-no-repositório)
- [Decisões](#decisões)

---

## Como funciona

Todo pedido passa pelo mesmo ciclo. O que é **julgamento** fica com o Claude; o que só gasta cota (ler, resumir, rascunhar, volume) vai para o agente de suporte.

```mermaid
flowchart TD
    P([Pedido do dono]) --> D{Só o dono decide?}
    D -- sim --> DEC["/decidir: uma pergunta,<br/>a recomendada primeiro"]
    DEC --> E
    D -- não --> E[Enunciado e classificação]
    E -- julgamento --> J[Claude edita<br/>fora da main]
    E -- suporte --> S["/bracal: Antigravity<br/>numa worktree limpa"]
    S --> J
    J --> T[testar.ps1]
    T -- falhou --> J
    T -- passou --> R["Revisão de contexto limpo<br/>/atacar ou /code-review"]
    R -- achado verificado --> J
    R -- limpo --> C[Commit no ramo<br/>ESTADO.md reescrito]
    C --> G{10 commits sem envio?}
    G -- não --> P
    G -- sim --> OK([Dono roda o push<br/>citando o hash])
```

1. **Pedido.** Dúvida que só o dono decide vira `/decidir`: uma pergunta por vez, com a opção recomendada primeiro.
2. **Enunciado e classificação**, em toda tarefa: julgamento ou suporte.
3. **Execução.** Suporte vai para o Antigravity pelo `bracal.ps1`; julgamento, o Claude faz.
4. **Teste.** O `testar.ps1` roda a suíte e devolve só o que falhou.
5. **Revisão.** Um revisor de contexto limpo tenta refutar o diff. **Achado só vale verificado**: quem acusa não confirma.
6. **Commit** no ramo, com os arquivos nomeados. O push é do dono.

O portão do `Stop` não deixa o turno acabar com mudança sem commit.

---

## Quem faz o quê

| Quem | Papel | Cota |
|---|---|---|
| **Claude Opus** | Decide e desenha: arquitetura, `/decidir`, atacar uma decisão | Claude Pro |
| **Claude Sonnet** | Roda o ciclo: enunciado, edição, teste, commit. Padrão de sessão nova | Claude Pro |
| **Antigravity CLI** (`agy`) | Agente de suporte. Opus 4.6 rascunha e faz volume; Sonnet 4.6 lê, resume e revisa; Gemini 3.8 Flash só dá segunda opinião | Assinatura Google |
| **Subagente de contexto limpo** | Reserva da revisão, quando o Antigravity falha | Claude Pro |
| **O dono** | Decisões irreversíveis, push, credenciais, mudanças de trava | — |

No código e nos registros ele ainda aparece como **braçal** (`/bracal`, `bracal.ps1`, `bracal-falhas.jsonl`), o nome interno de quando só fazia volume. O Antigravity **não roda comandos, não lista pastas e não commita**: lê e escreve os arquivos citados pelo nome, numa worktree descartável, e o que entrega é insumo. Se falhar, voltar vazio ou ficar sem cota, a tarefa volta para o Claude e a falha vai para `aprendizado/bracal-falhas.jsonl`.

O OmniRoute fica instalado e parado, e o Gemini CLI saiu do caminho porque não aceita mais conta pessoal ([D-10](cofre/Decisao%20-%20D-10%20Bracal%20so%20com%20modelos%20escolhidos.md)).

---

## Autonomia e travas

| Faz sozinho | Registra e segue | Para e espera o dono |
|---|---|---|
| Testar, atacar o próprio diff, revisar em contexto limpo, mandar trabalho ao suporte, criar worktree, commitar no ramo, atualizar o `ESTADO.md` | Escolha com duas saídas razoáveis, nome e estrutura, dependência pequena, TODO não crítico — vira linha em **Suposições** | Push, produção, pagamento, apagar dado, tocar `.env` ou credencial, dependência grande, mudar contrato de API |

Mais de cinco Suposições viram **Pendência**, e o Claude passa a fazer só o reversível óbvio.

Cada trava tem **política** (a regra no `CLAUDE.md`) e **mecanismo** (o que impede de fato):

| Trava | Mecanismo |
|---|---|
| Push só com OK do dono citando o hash | `git push` em `permissions.deny`; o [`hooks/pre-push`](hooks/pre-push) só deixa passar com `CEREBRO_OK=<hash>` igual ao `HEAD` |
| Nunca `git add -A` nem `git add .` | `permissions.deny` |
| Nenhum agente lê `.env`, chave, token ou a pasta `contas/` | `permissions.deny` barra a leitura de `.env*`, `*.pem`, `id_rsa*` e `contas/`; o `bracal.ps1` monta o ambiente do executor por lista branca e recusa worktree com arquivo de credencial |
| `kubectl` só lê | `delete`, `apply`, `edit`, `patch` e `scale` em `permissions.deny` |
| Turno não acaba com mudança solta | Gancho `Stop` com o [`portao.ps1`](portao.ps1), com teto de duas tentativas |

---

## As peças

### Skills (`.claude/skills/`)

| Skill | Para quê |
|---|---|
| `/decidir` | Leva ao dono uma decisão que só ele pode tomar e registra a resposta |
| `/bracal` | Escreve o enunciado e despacha para o agente de suporte, com o modelo do papel |
| `/atacar` | Revisão de contexto limpo: tenta refutar um diff, desenho ou decisão; primeiro no Antigravity |
| `/fechar` | Fecha a sessão sem perder o fio: `RETOMAR.md` curto, `ESTADO.md`, commit |
| `/revisar` | Revisão periódica do próprio Cérebro, em três níveis de risco |
| `/projeto` | Cria ou adota um projeto em `projetos/`, com git, `pre-push`, índice e nota no cofre |
| `/prompt-master` | Gera prompts otimizados para outras ferramentas de IA (de terceiros, MIT; ver `ORIGEM.md`) |

### Scripts

| Script | O que faz |
|---|---|
| [`bracal.ps1`](bracal.ps1) | Despacha uma tarefa ao executor externo numa worktree git limpa e fora da `main`, com ambiente de lista branca. Guarda saída, erro e `meta.json` em `execucoes/` |
| [`testar.ps1`](testar.ps1) | Roda a suíte e imprime só o que falhou |
| [`portao.ps1`](portao.ps1) | Gancho `Stop`: barra o fim do turno com mudança não commitada |
| [`backup-conversa.ps1`](backup-conversa.ps1) | Copia a transcrição para `conversas/`: um espelho por sessão no fim de cada turno, uma foto com data no `PreCompact` e no `SessionEnd` |
| [`revisar.py`](revisar.py) | Reduz as transcrições a sinais para a revisão periódica, sem IA. `--autoteste` confere a si mesmo |
| [`painel.ps1`](painel.ps1) | Lê o cofre, o `ESTADO.md` e as execuções e gera os dados do painel |
| [`subir-omniroute.ps1`](subir-omniroute.ps1) | Sobe o OmniRoute preso a `127.0.0.1` (hoje parado) |

### O mod `cerebro` (`mods/cerebro/`)

Plugin do Claude Code que roda dentro da sessão:

- **Painel lateral** com pendências, Suposições, RAM livre, últimas execuções e últimos commits. `/cerebro` reabre.
- **O Claude ao vivo:** grava cada turno em `painel/vivo/` e julga o fim dele — **satisfatório**, **precisa de polimento** ou **só conversa**.
- **Pedidos do painel** entram no campo de mensagem; o dono confere e aperta Enter.
- **Avisos de gasto:** pede `/atacar` a cada 4 commits ou com 150 mil tokens de contexto, e `/fechar` com 300 mil tokens ou com a cota de 5 h em 85%.

### O painel (`painel/`)

Em React + Vite, em `http://127.0.0.1:8765`. No centro, o grafo do cofre; embaixo, as raias de tarefas pendentes, em execução e concluídas. Enquanto o Claude trabalha, a energia sai dele e acende cada nota que ele toca; quando o Antigravity roda, ela passa pelo nó do agente de suporte. Cada pendência mostra o que falta, por que importa, como resolver à mão e como conferir. Detalhes em [`cofre/Peca - Painel.md`](cofre/Peca%20-%20Painel.md).

### O cofre (`cofre/`)

Um cofre Obsidian com o conhecimento do Cérebro, ligado por links: agentes, peças, regras, **decisões**, **lições**, **pendências**, técnicas e projetos. Comece pelo [`00 Mapa`](cofre/00%20Mapa.md).

---

## Continuidade e economia de tokens

O que segura o fio entre sessões são os arquivos, não o chat.

| Onde | O que guarda |
|---|---|
| [`ESTADO.md`](ESTADO.md) | Onde a tarefa está: validado, falta, pendências, suposições |
| [`RETOMAR.md`](RETOMAR.md) | Até 40 linhas para a próxima sessão pegar o fio: em andamento, próximo passo, já conferido, decisões, arquivos |
| Memória do Claude | Como trabalhar com o dono e lições sobre o próprio trabalho (fora do repositório) |
| `cofre/` | Decisões, lições e pendências, com quatro campos cada lição: erro, causa, regra, como conferir |
| `conversas/` | Backup das transcrições (fora do repositório) |

Regras que economizam:

- **Uma tarefa por sessão.** Terminou, ou o mod avisou: `/fechar`, e a sessão nova começa pelo `RETOMAR.md`.
- **Cota perto do fim, o contexto vai para arquivo.** Com a janela de 5 h em 85%, nada de passo novo: `RETOMAR.md`, `ESTADO.md`, commit.
- **Leia o pedaço, não o arquivo.** Saída de comando passa por filtro; transcrição e backup só pelo `revisar.py`.
- **O que não é decisão vai para o suporte**, que gasta a cota Google, não a do Claude.

---

## Estrutura de pastas

```text
CerebroNB/
├── CLAUDE.md               regras lidas em toda sessão
├── regras-globais.md       organização de pastas; importado pelo ~/.claude/CLAUDE.md
├── ESTADO.md               onde a tarefa está
├── RETOMAR.md              o fio para a próxima sessão
├── LEIAME.md               ponteiro curto para este README
├── O-QUE-FOI-FEITO.md      relatório da montagem do Cérebro (23 a 26/10/2026)
├── .claude/
│   ├── settings.json       travas (permissions.deny) e ganchos Stop, PreCompact, SessionEnd
│   └── skills/             decidir, bracal, atacar, fechar, revisar, projeto, prompt-master
├── hooks/pre-push          push só com o hash citado
├── *.ps1, revisar.py       despacho, teste, portão, backup, painel, revisão
├── mods/cerebro/           o mod do Claude Code
├── painel/                 o painel em React + Vite
├── cofre/                  o cofre Obsidian
└── projetos/INDICE.md      índice dos projetos (cada um com git próprio)
```

---

## Como usar

**Requisitos:** Windows com PowerShell 5.1, Git, o app do Claude Code num plano Claude Pro, Node.js para o painel e Python para o `revisar.py`. Para o agente de suporte, o Antigravity CLI logado com a conta Google. O Obsidian é opcional, para navegar o cofre.

1. **Abra as sessões do Claude Code nesta pasta.** É daqui que valem o `CLAUDE.md`, as skills e as travas. Os projetos são trabalhados pelo caminho, sem trocar de pasta.
2. **Ganchos:** o `.claude/settings.json` aponta para os scripts por caminho absoluto. Se a pasta mudar de lugar, ajuste esses caminhos.
3. **`pre-push` em cada repositório de trabalho** (o `/projeto` já faz isso):

   ```bash
   cp hooks/pre-push <repo>/.git/hooks/pre-push && chmod +x <repo>/.git/hooks/pre-push
   ```

4. **Mod:** o marketplace local se chama `cerebronb` e o plugin, `cerebro`. No app: **+** ao lado da caixa de mensagem › **Plugins** › **Add marketplace** com a pasta `mods/cerebro` › **Add plugin** `cerebro`. Depois de mudar o mod:

   ```bash
   claude plugin marketplace update cerebronb
   claude plugin update cerebro@cerebronb
   ```

5. **Painel:**

   ```bash
   cd painel
   npm install
   npm run dev
   ```

6. **Cofre:** no Obsidian, *Abrir pasta como cofre* › `cofre`. As cores do grafo e o snippet `cores` já vêm ligados.
7. **Primeiro despacho ao suporte:** uma tarefa só de leitura num repositório de brinquedo. Confira o `meta.json` e o Fechamento antes de mandar escrita.

---

## O que não está no repositório

O [`.gitignore`](.gitignore) deixa de fora o que é pessoal, volumoso ou vive em outro lugar:

| Fora | Por quê |
|---|---|
| `conversas/` | Transcrições completas: grandes e pessoais |
| `execucoes/`, `aprendizado/` | Saídas e falhas de cada despacho; a revisão periódica lê na máquina |
| `painel/vivo/`, `painel/public/dados.json` | Estado ao vivo, refeito a cada uso |
| `revisoes/` | Sinais gerados pelo `revisar.py` |
| `projetos/*` | Cada projeto tem o próprio git; aqui fica só o `INDICE.md` |
| `.env*`, `*.pem`, `id_rsa*`, `contas/` | Credenciais nunca entram |

A memória do Claude mora em `~/.claude/projects/`, fora da pasta.

---

## Decisões

Cada decisão tem nota própria no cofre, com o que foi decidido e por quê.

- [D-01 — Um plano Pro no lugar de quatro contas](cofre/Decisao%20-%20D-01%20Um%20plano%20Pro%20no%20lugar%20de%20quatro%20contas.md)
- [D-02 — OmniRoute fora do caminho crítico](cofre/Decisao%20-%20D-02%20OmniRoute%20fora%20do%20caminho%20critico.md)
- [D-03 — Gemini auxilia e nunca decide](cofre/Decisao%20-%20D-03%20Gemini%20auxilia%20e%20nunca%20decide.md)
- [D-04 — Reversível é automático](cofre/Decisao%20-%20D-04%20Reversivel%20e%20automatico.md)
- [D-05 — Revisão por sessão limpa](cofre/Decisao%20-%20D-05%20Revisao%20por%20sessao%20limpa.md)
- [D-06 — Memória nativa no lugar do cofre de lições](cofre/Decisao%20-%20D-06%20Memoria%20nativa%20no%20lugar%20do%20cofre%20de%20licoes.md)
- [D-07 — Travas no harness e não em script](cofre/Decisao%20-%20D-07%20Travas%20no%20harness%20e%20nao%20em%20script.md)
- [D-08 — Opus decide e Sonnet executa](cofre/Decisao%20-%20D-08%20Opus%20decide%20e%20Sonnet%20executa.md)
- [D-09 — Revisão periódica com níveis de risco](cofre/Decisao%20-%20D-09%20Revisao%20periodica%20com%20niveis%20de%20risco.md)
- [D-10 — Braçal só com modelos escolhidos](cofre/Decisao%20-%20D-10%20Bracal%20so%20com%20modelos%20escolhidos.md)
- [D-11 — Antigravity como agente de suporte](cofre/Decisao%20-%20D-11%20Antigravity%20como%20agente%20de%20suporte.md)
- [D-12 — Repositório privado no GitHub](cofre/Decisao%20-%20D-12%20Repositorio%20privado%20no%20GitHub.md)

---

<sub>Repositório privado, de uso pessoal. Mantido por Nicholas.</sub>
