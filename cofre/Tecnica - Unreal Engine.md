# Unreal Engine

#tecnica

Motor 3D da Epic, usado aqui para vídeo, não jogo.

## Onde usei

| Projeto | Versão | Para quê |
|---|---|---|
| [[Projeto - Video smartphone Unreal]] | 5.8 | smartphone em vista explodida, 25 s, 1080p |

## O que aprendi

- Cena inteira gerada por script: `UnrealEditor-Cmd ... -run=pythonscript -script=build_scene.py -nullrhi -unattended` apaga e recria tudo sem abrir janela.
- Com 8 GB de RAM, Nanite e Virtual Shadow Maps desligados em `Config/DefaultEngine.ini`: a reserva de memória do Nanite estourava o limite do Windows.
- A prévia pula quadros, então motion blur e reflexos do Lumen deixam rastros nela que o render final não tem — não corrigir o que só a prévia mostra.

## Ligações

[[Tecnica - Python]] · [[Tecnica - PowerShell 5.1]]
