# Mapa do CerebroNB

Cofre do coordenador: o que existe, o que foi decidido e por quê. Ponto de entrada.

> Montado em 2026-10-23 a partir dos repositórios de [NicholasBraga28](https://github.com/NicholasBraga28) e das decisões tomadas na sessão de desenho do CerebroNB.

## Legenda das tags

| Tag | Cor | O que marca |
|---|---|---|
| #projeto | roxo `#A07BF6` | um repositório ou produto |
| #conceito | cinza `#8B93A7` | vocabulário do domínio |
| #peca | azul `#3B82F6` | componente do CerebroNB |
| #agente | âmbar `#F5A524` | modelo, conta ou executor |
| #decisao | verde `#2DBE7E` | escolha feita, com o motivo |
| #regra | vermelho `#E5484D` | trava, invariante, o que não se faz |
| #licao | ciano `#06B6D4` | erro que já aconteceu e a regra que saiu dele |
| #pendencia | magenta `#E93D82` | espera uma ação do dono |
| #tecnica | lima `#A3E635` | stack, biblioteca ou técnica — onde foi usada e o que ensinou |

As cores valem em três lugares: as pílulas de tag no modo de leitura, as **ligações** (coloridas pelo tipo da nota de destino) e os nós do **grafo**. Vêm do snippet `cores.css` e dos grupos de cor em `.obsidian/graph.json`.

## Projetos

Moram em `D:\CerebroNB\projetos\` (índice em `projetos/INDICE.md`); um projeto novo nasce com `/projeto`.

- [[Projeto - Pausa]] — agenda de massagens da Semantix, o projeto principal
	- [[Projeto - Pausa backend]] · [[Projeto - Pausa frontend]]
- [[Projeto - Video smartphone Unreal]] — vídeo em Unreal Engine 5.8 de um smartphone em vista explodida
- [[Projeto - JAVA CP 1.2]] — exercício de DAO, Factory e Singleton na FIAP
- [[Projeto - Perfil do GitHub]] — o README do perfil
- [[Projeto - CerebroNB]] — o próprio Cérebro, ligado às técnicas que usa
- `Projetos` — repositório privado, criado em 2026-09-23, vazio até hoje. Sem nota própria.

## Técnicas

Cada uma diz em que projeto foi usada e o que ensinou; é por elas que os projetos se conectam no grafo.

- **Frontend:** [[Tecnica - React]] · [[Tecnica - Vite]] · [[Tecnica - Tailwind CSS]] · [[Tecnica - Motion]] · [[Tecnica - React Aria Components]] · [[Tecnica - three.js]]
- **Backend e dados:** [[Tecnica - NestJS]] · [[Tecnica - Prisma]] · [[Tecnica - PostgreSQL]] · [[Tecnica - SQLite]] · [[Tecnica - Docker]] · [[Tecnica - Jest]]
- **Linguagens e runtime:** [[Tecnica - TypeScript]] · [[Tecnica - Node.js]] · [[Tecnica - Java]] · [[Tecnica - Python]] · [[Tecnica - PowerShell 5.1]]
- **Padrões:** [[Tecnica - Padroes DAO Factory Singleton]]
- **Ferramentas:** [[Tecnica - Git]] · [[Tecnica - Claude Code]] · [[Tecnica - Obsidian]] · [[Tecnica - Unreal Engine]]

## O CerebroNB

- [[Peca - Desenho do CerebroNB]] — a lista das peças
- [[Peca - Ciclo de trabalho]] — como uma tarefa anda, do pedido ao push
- [[Peca - Portao de revisao]] — o que roda sozinho quando você não está
- [[Peca - Painel]] — este cofre em grafo, e as tarefas pendentes, em execução e concluídas
- [[Peca - Revisao periodica]] — o Cérebro lendo o próprio histórico e propondo mudar a si mesmo
- [[Peca - Travas no harness]] · [[Peca - Despachante bracal]] · [[Peca - Estado e pendencias]] · [[Peca - Skills do Cerebro]]

## Quem trabalha

[[Agente - Claude Pro coordenador]] · [[Agente - Antigravity bracal]] · [[Agente - Gemini Pro auxiliar]] · [[Agente - OmniRoute faixa bracal]] · [[Agente - Subagente de contexto limpo]]

## Decisões

- [[Decisao - D-01 Um plano Pro no lugar de quatro contas]]
- [[Decisao - D-02 OmniRoute fora do caminho critico]]
- [[Decisao - D-03 Gemini auxilia e nunca decide]]
- [[Decisao - D-04 Reversivel e automatico]]
- [[Decisao - D-05 Revisao por sessao limpa]]
- [[Decisao - D-06 Memoria nativa no lugar do cofre de licoes]]
- [[Decisao - D-07 Travas no harness e nao em script]]
- [[Decisao - D-08 Opus decide e Sonnet executa]]
- [[Decisao - D-09 Revisao periodica com niveis de risco]]
- [[Decisao - D-10 Bracal so com modelos escolhidos]]
- [[Decisao - D-11 Antigravity como agente de suporte]]
- [[Decisao - D-12 Repositorio privado no GitHub]]

## Regras duras

[[Regra - Toda falha vira licao]] · [[Regra - Push so com OK citando o hash]] · [[Regra - Nunca git add -A]] · [[Regra - Nenhum agente le credencial]] · [[Regra - Contexto e dinheiro]] · [[Regra - Fan-out e excecao]] · [[Regra - Tarefa cabe em cinco horas]]

## Lições

Alimentadas por [[Regra - Toda falha vira licao]] — erro do projeto ou falha da sessão, os dois entram, com erro, causa, regra e como conferir.

[[Licao - Recarregar o mod apaga a memoria dele]] · [[Licao - Julgamento do turno olhava a ferramenta e nao o efeito]] · [[Licao - Portao cobra a sessao errada]] · [[Licao - Gancho preso a evento que nao acontece]] · [[Licao - Permissao por prefixo nao pega toda grafia do comando]] · [[Licao - Caminho tem mais de uma grafia]] · [[Licao - Indice de array pode ser undefined no TypeScript estrito]] · [[Licao - Gancho so vale na pasta onde a sessao abre]] · [[Licao - Lista generica estoura no PowerShell 5]] · [[Licao - ps1 sem BOM vira ANSI no PowerShell 5]] · [[Licao - stderr nativo mata o script no PowerShell 5]] · [[Licao - Heredoc longo quebra no Bash]] · [[Licao - Valor de dominio em dois lugares]] · [[Licao - Placeholder de template vai pra producao]] · [[Licao - D de dados read-only para o usuario]] · [[Licao - Sandbox do Codex nao roda tudo]] · [[Licao - Interromper o chat mata workflow]] · [[Licao - PowerShell acha o bash do WSL primeiro]] · [[Licao - Suite e2e inteira estoura o tempo]]

## Pendências

- [[Pendencia - Permissao de escrita no D]]
- [[Pendencia - O que o Claude Pro libera de modelo]]
- [[Pendencia - Duracao da sessao divergente]]
- [[Pendencia - Perfil do GitHub com links de exemplo]]
