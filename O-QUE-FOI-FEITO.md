# O que foi feito no CerebroNB

Relatório da sessão principal (`85880643`), de 23 a 26 de outubro de 2026. Saldo: 18 commits no repositório do Cérebro, 92 notas no cofre, 6 skills, um painel ao vivo e um mod. Tudo em `D:\CerebroNB`.

---

## 1. O desenho: do Cérebro original para a versão Pro

O Cérebro original roda no plano Max 20x, com várias contas e vários agentes em paralelo. O CerebroNB é a versão enxuta para o **Claude Pro**:

| Papel | Quem | Regra |
|---|---|---|
| Coordenador | Claude Pro | Decide, revisa, integra e commita. Não escreve volume |
| Auxiliar | Gemini Pro | Ajuda, inclusive em código, mas nunca tem a última palavra: o que produz é insumo |
| Braçal | OmniRoute | Trabalho de volume, fora do caminho crítico, nunca na frente do coordenador |

- **Ficou do original:** o ciclo (pedido → enunciado → execução → teste → revisão por quem não implementou → commit), as travas, o cofre de lições, o estado em arquivo e o painel.
- **Saiu:** as várias contas, o 24/7 (só fazia sentido para o Cursor), o fan-out de agentes (aqui é um subagente por vez) e os modos prontos.
- **Modelo (D-08):** **o Opus decide e desenha, o Sonnet roda o ciclo.** Toda sessão nova abre em Sonnet. A premissa inicial, "o Pro não tem Opus", estava errada e virou lição.
- **Autonomia:** *reversível é automático, irreversível espera.* Testar, revisar e commitar no ramo eu faço sozinho. Push, produção, pagamento, apagar dado e credencial esperam o seu OK, citando o hash.

## 2. Regras e travas

- **`CLAUDE.md`** guarda as regras do Cérebro: modelo, autonomia, travas, ciclo, o que o Pro impõe, sessões e contexto, lição aprendida, revisão, painel e projetos.
- **`.claude/settings.json`**:
  - `permissions.deny` barra `git push`, `git add -A` e `git add .`, `kubectl` de escrita, `icacls`, leitura de `.env*`, chaves e a pasta `contas`.
  - Três ganchos: portão e backup no fim de cada turno, e backup também na compactação e no fim da sessão.
- **`hooks/pre-push`**: push só com `CEREBRO_OK=<hash>`. Ele existe porque o teste mostrou que `git -C <pasta> push` escapava da permissão; testado contra um remoto descartável.
- **Portão (`portao.ps1`)**: não deixa o turno acabar com mudança sem commit, com teto de duas tentativas.
- Cada trava foi **vista disparando de verdade**, não só escrita.

## 3. O cofre Obsidian (`cofre/`)

São 92 notas, com tags coloridas no grafo e nos links. Comece por `00 Mapa.md`.

| Tipo | Quantas | O que é |
|---|---|---|
| Técnica | 22 | Stack, biblioteca ou técnica usada nos projetos, com onde usou e o que aprendeu |
| Lição | 18 | Erro, causa, regra e como conferir |
| Pendência | 10 | O que falta, por que o Cérebro precisa, como resolver na mão, como conferir |
| Peça, Decisão, Regra | 25 | Como o Cérebro funciona e por quê |
| Projeto | 7 | Os projetos do seu GitHub, ligados às técnicas que usam |
| Conceito, Agente | 9 | Vocabulário e quem faz o quê |

## 4. Toda falha vira lição

A regra que você criou: todo erro identificado, do projeto ou meu, vira nota na hora com quatro campos (**erro, causa, regra, como conferir**).

- Ela foi aplicada retroativamente aos achados do GitHub: a duração de sessão divergente e os links de exemplo do perfil.
- **Erro que volta sobe um degrau: lição → regra no `CLAUDE.md` → mecanismo.** Três já subiram: a barra invertida no Bash, o servidor órfão e a permissão que não pegava toda grafia do comando (essa última virou o `pre-push`).

## 5. A mudança para o `D:`

Você pediu "tudo, tudo mesmo" no `D:\CerebroNB`, porque o `C:` tem pouco espaço.

- Foram 603 arquivos, conferidos por hash. O `git fsck` saiu limpo, com o mesmo HEAD.
- O `D:` veio de outra instalação do Windows e estava travado. Você liberou só `D:\CerebroNB`, como administrador; o resto do disco continua só leitura.
- As **regras globais** também mudaram para cá (`regras-globais.md`), importadas pelo `~/.claude/CLAUDE.md`. Valem em qualquer pasta, e foi conferido numa sessão nova.

## 6. Projetos ligados ao Cérebro

- **Todo projeto mora em `projetos/<nome>`**, com o próprio git, e é listado em `projetos/INDICE.md`. Os que já existiam fora entram por junção, sem mover nada.
- **`/projeto`** cria ou adota um projeto: pasta, git, `pre-push`, nota no cofre e linha no índice.
- **Fecho de rodada:** stack ou técnica nova vira nota `Tecnica - ...`, e erro vira lição. É assim que cada projeto ensina o Cérebro.
- A sessão abre sempre em `D:\CerebroNB` e trabalha no projeto pelo caminho, para as regras, as skills e as travas continuarem valendo.

## 7. Revisão periódica

Ideia trazida do OpenJarvis: o Cérebro relê o que aconteceu e propõe mudar a si mesmo.

- **`revisar.py`** reduz as transcrições a sinais, sem IA: erros repetidos, perguntas, saídas grandes, o portão e os votos do painel. Ele tem autoteste.
- **`/revisar`** propõe mudanças em três níveis:
  - `auto`: lição e ligação no cofre; aplica sozinho.
  - `review`: `CLAUDE.md`, skills e memória; espera seu OK.
  - `manual`: ganchos e travas; só aponta.
- A primeira revisão foi em 23/10. As propostas que esperam você estão em `Pendencia - Propostas da revisao de 23-10`.

## 8. Contexto e cota: retomar sem perder o fio

- **Uma tarefa por sessão.** O que precisa sobreviver vai para arquivo na hora, nunca só para o chat.
- **`RETOMAR.md`** é para uma sessão nova que não sabe nada. Basta dizer "leia o RETOMAR.md e continue".
- **Backup de conversa** no fim de cada turno, em `conversas/` (fora do git), visto disparando pelo app.
- **Regra da cota (sua, de 26/10):** confiro a cota antes de cada tarefa e entre os passos. Com a janela de 5 horas em **85%**, nenhum passo novo começa: o contexto vai para o `RETOMAR.md` e o `ESTADO.md`, e eu commito. Foi aplicada no mesmo dia, com a janela em 87%.
- **Quanto o Pro libera** (resolvido em 26/10):
  - Não existe teto separado de Opus. Há duas janelas, 5 horas e semanal, ambas para todos os modelos, e o saldo é o mesmo para o Claude e o Claude Code.
  - A Anthropic não publica o teto em horas.
  - Por medição, a semana comporta pelo menos 7 janelas cheias de 5 horas.

## 9. O painel (`painel/`)

React + Vite em http://127.0.0.1:8765. Para subir, rode `npm run dev` dentro de `painel`.

- **No centro, o grafo 3D do cofre**: arraste para girar e clique numa nota para ver o resumo; dá para abrir a nota no Obsidian.
- **O Claude como neurônio:**
  - Enquanto trabalho, o átomo do topo gira.
  - A energia sai do nó do Claude, passa pelo grupo e acende cada nota que eu leio ou edito, criando a ligação na hora.
  - Mexer na memória acende o próprio Claude.
- **Três raias embaixo:** Pendentes, Em execução (ao vivo, com relógio) e Concluídas.
- **Pendência clicável:** abre a revisão com o que falta, por que o Cérebro precisa, como resolver na mão e como conferir. Vem da nota `Pendencia - ...`.
- **Botões da pendência:**
  - *Resolver com Prompt Master*: põe no campo de mensagem de uma sessão aberta na tela um pedido já montado.
  - *Já resolvi: pedir conferência*: faz o mesmo com um pedido para eu conferir.
  - Nos dois casos, você confere e aperta Enter; nada é enviado sozinho.
- **O Cérebro aprendendo:**
  - No fim de cada turno, o mod julga: **satisfatório**, **precisa de polimento** ou **só conversa**.
  - Você concorda ou não ("está boa" / "precisa polir").
  - O placar aparece em Concluídas, e a revisão periódica lê as discordâncias para propor regras melhores.
- **Segurança:** só a própria página consegue pedir. Outro site recebe 403, e desde hoje nenhuma outra página consegue nem ler a atividade.

## 10. O mod `cerebro` (`mods/cerebro/`, versão 0.2.3)

- Mostra um painel ao lado do chat com OK pendente, RAM livre, execuções do braçal e commits (`/cerebro` reabre).
- Grava cada turno em `painel/vivo/`, julga o fim, e é ele quem põe o pedido do painel no campo de mensagem.
- **0.2.2 (26/10)** consertou os 12 achados do revisor de contexto limpo:
  - turno que sumia quando o seguinte começava cedo;
  - commit feito pelo Bash que não era contado;
  - "teste" lido num `git commit -m "corrige tsc"`;
  - o cartão do painel que aparecia com o nome do aviso do sistema;
  - mais oito menores.
- **0.2.3 (26/10)** consertou os 3 defeitos que uma segunda revisão, também de contexto limpo, achou nesses consertos.
- Ele entra nas sessões novas.

## 11. Prompt Master: como usar

É uma skill de terceiros (nidhinjs/prompt-master, licença MIT), lida inteira antes de instalar, em `.claude/skills/prompt-master/`.

- **Em qualquer sessão:** `/prompt-master Ferramenta alvo: Claude Code. Quero ...`. Ele devolve um prompt pronto, otimizado para a ferramenta que você disser. Dizer a ferramenta poupa uma pergunta.
- **Pelo painel:** o botão *Resolver com Prompt Master* de cada pendência já monta esse pedido com tudo o que a nota sabe.

## 12. O que ainda falta

| Item | Por que espera |
|---|---|
| `pre-push` no `reservas-massagem` | Pequeno; falta fazer |
| Backup no Google Drive | Falta o caminho da sua pasta do Drive |
| Braçal sem executores | Instalar o Gemini CLI e o OmniRoute; o primeiro despacho é só leitura |
| Portão nos projetos e "só o que a sessão mexeu" | Mexe em trava: decisão sua |
| Propostas da revisão de 23/10 e a segunda revisão | Esperam seu OK |
| Duração da sessão divergente e links do perfil | Decisões dos projetos |
| Ver o mod 0.2.3 ao vivo | Numa sessão nova: um turno que só commita deve mostrar "1 commit(s)" |

Cada item tem nota no cofre e aparece clicável no painel.

## 13. No dia a dia

1. Abra a sessão em `D:\CerebroNB`. Ela abre em Sonnet; para decidir ou desenhar, use `/model opus`.
2. Projeto novo: `/projeto`. Decisão sua: `/decidir`. Revisão: `/revisar`.
3. Deixe o painel aberto para ver o que está rodando e o que falta.
4. Terminou uma tarefa ou a cota chegou em 85%: o `ESTADO.md` e o `RETOMAR.md` seguram o fio. Abra uma sessão nova e diga "leia o RETOMAR.md e continue".
