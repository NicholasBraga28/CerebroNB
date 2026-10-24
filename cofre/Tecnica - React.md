# React

#tecnica

Biblioteca de interface por componentes. A base dos dois frontends.

## Onde usei

| Projeto | Versão | Para quê |
|---|---|---|
| [[Projeto - Pausa frontend]] | 19 | site de reservas do colaborador |
| [[Projeto - CerebroNB]] | 19.3 | painel do Cérebro (`painel/`) |

## O que aprendi

- Controle acessível vem pronto do [[Tecnica - React Aria Components]] — grupos de rádio navegáveis por teclado e anunciados por leitor de tela, em vez de reinventar.
- Canvas que anima dentro do React: o laço de quadros lê as props mais recentes por um `ref`, então mudar filtro ou seleção não reinicia o laço (`painel/src/Grafo.jsx`).
- Cálculo pesado (o layout do grafo) fica num `useMemo` com uma assinatura dos dados, não a cada recarga.

## Ligações

[[Tecnica - Vite]] · [[Tecnica - TypeScript]]
