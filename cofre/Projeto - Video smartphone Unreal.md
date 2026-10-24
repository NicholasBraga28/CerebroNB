# Vídeo — smartphone em vista explodida

#projeto

Animação de 25 s (1920×1080, 30 fps) de um smartphone no estilo iPhone que se abre em camadas — vídeo da tela, vidro e OLED, carcaça lateral, câmeras, carcaça traseira — e se remonta. Tudo gerado por script: geometria, materiais, luzes, câmera e animação; muda-se uma medida, uma cor ou um tempo e gera-se de novo. Modelo genérico, sem marcas.

- **Pasta:** `projetos/video-smartphone-unreal/` — **junção** para `C:\Users\nicho\Claude\video-smartphone-unreal` (344 MB)
- **Repositório:** nenhum (não é git)
- **Desde:** 2026-10-07
- **Saída:** `render/smartphone_vista_explodida.mp4`

## Como se gera

Scripts em `scripts/`: `extrair_quadros.ps1` (vídeo da tela) e `gerar_texturas.ps1` (interface da tela) em PowerShell; `build_scene.py` monta a cena dentro do Unreal sem abrir janela; `render.ps1 preview` / `final` renderiza pelo Movie Render Queue.

## O que este projeto ensinou

O que vale para outros projetos está na técnica: [[Tecnica - Unreal Engine]] — Nanite e Virtual Shadow Maps desligados numa máquina de 8 GB, e a prévia que mostra rastros que o render final não tem.

## Técnicas

[[Tecnica - Unreal Engine]] · [[Tecnica - Python]] · [[Tecnica - PowerShell 5.1]]
