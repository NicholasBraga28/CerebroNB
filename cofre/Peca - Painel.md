# Painel

#peca

A tela do CerebroNB: **este cofre em grafo no centro**, e embaixo as tarefas em três raias — pendentes, em execução, concluídas. Modelo visual: uma esfera luminosa de notas, com os cartões de workflow por baixo.

## O que mostra

| Área | O que é | De onde vem |
|---|---|---|
| Topo | Contagem de notas, ligações e tarefas por raia | Os mesmos dados de baixo |
| Centro | Grafo 3D girando: cada ponto é uma nota, cada linha uma ligação entre notas, e os anéis são os eixos de tag | `cofre/*.md` |
| Trilho | Busca, filtro por tipo e o medidor de Suposições (de 0 a 5) | `cofre/` e `ESTADO.md` |
| Raias | Pendentes, Em execução, Concluídas | `ESTADO.md` e `execucoes/*/meta.json` |

**Como as raias se enchem:** Pendências e Falta do `ESTADO.md` viram *pendentes* — as Pendências levam o selo "você". A **Tarefa** do cabeçalho é a que está *em execução*. Já validado vira *concluída*. Do [[Peca - Despachante bracal]]: rodada com `meta.json` é concluída (verde se saiu 0, vermelha se falhou); pasta sem `meta.json` está em execução, ou *interrompida* se tiver mais de 3 horas.

As cores são as mesmas do snippet `cores.css` e do `graph.json` — um tipo tem a mesma cor no Obsidian e no painel.

## Como roda

```
cd painel
npm install   # só na primeira vez
npm run dev
```

Abre em http://127.0.0.1:8765 — a porta do painel do Cérebro original.

O `painel.ps1` lê o cofre, o `ESTADO.md` e as execuções e grava `painel/public/dados.json`. Quem o chama é o próprio servidor do Vite, a cada pedido de `/dados.json`, no máximo uma vez a cada 5 s. A página pede de novo a cada 15 s. Um comando só, sem vigia ao lado.

## Por dentro

React 19 + Vite, a pilha do [[Projeto - Pausa frontend]]. O grafo é canvas 2D com projeção 3D feita à mão, sem three.js: com ~60 nós não compensa o peso. A repulsão é O(n²), folgada até umas 500 notas.

| Arquivo | O que faz |
|---|---|
| `src/grafo.js` | Monta o grafo, faz o layout de forças em 3D, desenha, e acha o nó sob o ponteiro |
| `src/Grafo.jsx` | O canvas no React: laço de quadros, arrastar, rolar, clicar |
| `src/App.jsx` | Topo, trilho, cartão de detalhe e raias |
| `src/dados.js` | Tipos, cores, e a leitura dos itens do `ESTADO.md` |
| `vite.config.js` | O servidor que roda o `painel.ps1` antes de servir os dados |

## Comportamentos que não são óbvios

- Rótulo que bate em outro tenta o lado esquerdo do nó; se bater dos dois lados, some. No miolo denso sobra só o mais importante.
- Com uma nota aberta, o grafo desliza para a esquerda e a área do cartão conta como ocupada para os rótulos.
- O formato do grafo é sempre o mesmo para o mesmo cofre, porque a semente do layout é fixa.
- Os rótulos e resumos usam o **título H1** da nota, que tem acento — o nome do arquivo não tem.
- O gerador é só ASCII, por causa de [[Licao - ps1 sem BOM vira ANSI no PowerShell 5]].

## Ligações

[[Peca - Estado e pendencias]] · [[Peca - Desenho do CerebroNB]] · [[Conceito - Paridade de informacao]] — o painel é a paridade de informação virada para o dono: ver o que o coordenador sabe sem precisar perguntar.
