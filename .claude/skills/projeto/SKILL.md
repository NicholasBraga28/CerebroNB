---
name: projeto
description: Cria, adota ou clona um projeto em D:\CerebroNB\projetos\<nome>, com git e pre-push, linha no INDICE.md e nota no cofre ligada às técnicas que ele usa. Use quando o dono começar um projeto novo, quiser trazer para o Cérebro um projeto que já existe numa pasta, ou for trabalhar num repositório que só está no GitHub.
---

# Projeto

Todo projeto mora em `projetos/<nome>/` e ensina o Cérebro: a nota do projeto liga às técnicas que ele usa, e cada técnica guarda onde foi usada e o que se aprendeu. As regras de pasta estão em `regras-globais.md`.

## 1. Nome e modo

Nome da pasta em minúsculas, sem acento, com hífen (`site-portfolio`). Confira em `projetos/INDICE.md` e no cofre se o projeto já existe — se existir, é para trabalhar nele, não para criar outro.

| Modo | Quando | Como a pasta nasce |
|---|---|---|
| **novo** | começar do zero | `projetos/<nome>/` vazia, `git init -b main` |
| **adotar** | já existe numa pasta fora (ex.: `C:\Users\nicho\...`) | **junção**: `New-Item -ItemType Junction -Path D:\CerebroNB\projetos\<nome> -Target <pasta>` (PowerShell; não precisa de administrador). Não move nada. |
| **clonar** | só existe no GitHub | `git clone <url> projetos/<nome>` |

Junção se desfaz com `cmd /c rmdir "D:\CerebroNB\projetos\<nome>"` — **nunca** apagando a pasta: no PowerShell 5.1 isso pode apagar o projeto de verdade, no destino.

Trazer de vez um projeto de fora para o `D:` (em vez de junção) é mudança de lugar: só com o OK do dono, copiando com `robocopy` e conferindo por hash antes de apagar a origem.

## 2. Travas no projeto

Se o projeto tem git, instale o `pre-push` do Cérebro e confira:

```
cp D:/CerebroNB/hooks/pre-push projetos/<nome>/.git/hooks/pre-push
```

Se o projeto não tem `.gitattributes`, não crie um sem perguntar — muda o checkout de quem já trabalha nele. Projeto **novo** nasce com `* text=auto eol=lf`.

## 3. Arquivos do projeto (modo novo)

`LEIAME.md` curto: o que é, como roda, o que há em cada subpasta de `_paralelos`. Nada de estrutura para depois.

## 4. Índice

Uma linha em `projetos/INDICE.md`: pasta, descrição de uma linha, onde mora de verdade (a junção, se for), data de criação.

## 5. Nota no cofre

`cofre/Projeto - <Nome>.md`, com `#projeto` logo depois do título:

- uma frase do que é;
- **Pasta**, **Repositório** (GitHub, local ou nenhum) e **Desde**;
- seção `## Técnicas` com uma ligação `[[Tecnica - <Nome>]]` para cada stack, biblioteca ou técnica que ele usa.

Para cada técnica que ainda não tem nota, crie `cofre/Tecnica - <Nome>.md` (nome do arquivo sem acento) com `#tecnica`, uma linha do que é, uma tabela `Onde usei` (projeto, versão, para quê) e `O que aprendi` — **só o que de fato se aprendeu**, nunca texto de catálogo. Técnica que já existe ganha a linha deste projeto na tabela.

Ligue o projeto no `cofre/00 Mapa.md`, na seção Projetos.

## 6. Conferir e commitar

- Nenhuma ligação `[[...]]` quebrada no cofre.
- Commit no repositório do Cérebro só do que esta skill criou, com os arquivos nomeados (nunca `git add -A`): `projetos/INDICE.md`, a nota do projeto, as técnicas novas ou tocadas, o Mapa.
- No fim, diga em uma linha onde o projeto foi criado.

## Depois, a cada rodada no projeto

O fecho de rodada do `CLAUDE.md`: técnica nova vira nota ou linha, erro vira lição, decisão de arquitetura fica no projeto com link na nota dele.
