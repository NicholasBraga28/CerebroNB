# Índice de projetos

Todo projeto feito com o Claude mora aqui, numa pasta `projetos/<nome>/` — nome em minúsculas, sem acento, palavras separadas por hífen. As regras estão em `D:\CerebroNB\regras-globais.md`.

As sessões do Claude Code abrem em `D:\CerebroNB` e trabalham aqui pelo caminho, então todo projeto usa a mesma memória, as mesmas skills e as mesmas travas do Cérebro. Cada projeto tem **o próprio git**; o git do Cérebro ignora esta pasta, menos este arquivo.

Para criar, adotar ou clonar um projeto, use `/projeto`: ele cria a pasta, instala o `pre-push`, acrescenta a linha aqui, escreve a nota `cofre/Projeto - <Nome>.md` e liga o projeto às técnicas que ele usa (`cofre/Tecnica - <Nome>.md`).

## Projetos

| Projeto | Descrição | Onde mora de verdade | Criado em |
|---|---|---|---|
| `reservas-massagem/` | Pausa: agenda de massagens da Semantix, com frontend React e API NestJS. `_paralelos/animacao-logo`: animação da logo em MP4 (2026-10-27) | **junção** para `C:\Users\nicho\Claude\reservas-massagem` | 2026-10-02 |
| `video-smartphone-unreal/` | Vídeo em Unreal Engine 5.8 de um smartphone em vista explodida | **junção** para `C:\Users\nicho\Claude\video-smartphone-unreal` | 2026-10-07 |

Só no GitHub, sem pasta aqui ainda (o `/projeto` clona quando for trabalhar neles): `JAVA-CP-1.2`, `NicholasBraga28` (perfil). O próprio Cérebro é a raiz, `D:\CerebroNB`.

## Junção: o que é e o cuidado que exige

Uma junção é uma pasta que aponta para outra: o projeto aparece aqui sem sair do lugar, e o que você muda por um caminho aparece no outro. Serve para os projetos que já existiam fora.

**Para desfazer uma junção, nunca apague a pasta.** No Windows PowerShell 5.1, `Remove-Item -Recurse` numa junção pode apagar o **conteúdo do projeto de verdade**, no destino. O jeito seguro remove só o atalho:

```
cmd /c rmdir "D:\CerebroNB\projetos\<nome>"
```

Para trazer um projeto de fora para cá de vez (liberar espaço no `C:`): desfaça a junção como acima, copie com `robocopy`, confira por hash e só então apague a origem — o mesmo caminho da mudança do Cérebro para o `D:`.
