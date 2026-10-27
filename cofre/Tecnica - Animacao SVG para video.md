# Animação SVG para vídeo

#tecnica

Animar uma logo em SVG no navegador e exportar MP4 sem programa de edição. Usada em 2026-10-27 na logo do [[Projeto - Pausa]].

## Como funciona

1. **A logo vira vetor.**
   - Os pixels da imagem são lidos no próprio navegador (canvas), e as cores e as medidas saem de lá.
   - As letras são refeitas como traço único com pontas redondas, sobrepostas à imagem para conferir.
   - Chegou a 90–96% de sobreposição por letra.
2. **A animação é uma função do tempo**, `desenhar(t)`.
   - Traço que se desenha: `stroke-dasharray` igual ao comprimento, mais `stroke-dashoffset`.
   - Barras que crescem: o `d` do caminho muda a cada quadro.
   - A troca de cor e o brilho entram do mesmo jeito.
   - O mesmo `t` dá o mesmo quadro, na prévia e na exportação.
3. **A exportação é feita quadro a quadro.**
   - O SVG é serializado, vira `Image`, passa por canvas e vira PNG 1920×1080.
   - Cada PNG vai por POST para um `servidor.py` (biblioteca padrão do Python).
   - No fim, o `ffmpeg` monta o vídeo: `libx264`, `yuv420p`, `-movflags +faststart`, que abre em qualquer player, editor e celular.

## O que aprendeu

- **O `ffmpeg` sem instalador:** `pip install --user imageio-ffmpeg` traz um binário estático (7.1). O `--user` grava em `AppData\Roaming`, que o app do Claude não desvia.
- **No filtro do `ffmpeg`,** expressão com vírgula vai entre aspas simples (`select='eq(n,12)+eq(n,24)'`); sem elas, a vírgula separa filtros.
- **Para conferir o vídeo,** tire uma folha de quadros com o próprio `ffmpeg` (`select` + `tile`) e abra a imagem. O navegador do app, escondido, não roda `requestAnimationFrame`, e o script que espera por ele trava.
- **Vídeo `.mov` de referência,** gravado de uma tela, abre no navegador se for H.264. Dá para ver o movimento tirando quadros durante o play; a busca por tempo nem sempre atualiza a imagem.

## Ligações

[[Tecnica - Python]] · [[Projeto - Pausa]]
