# Vite

#tecnica

Servidor de desenvolvimento e empacotador do frontend.

## Onde usei

| Projeto | Versão | Para quê |
|---|---|---|
| [[Projeto - Pausa frontend]] | 7 | dev server com repasse de `/api` para o backend |
| [[Projeto - CerebroNB]] | 8.3 | servidor do painel em `127.0.0.1:8765` |

## O que aprendi

- O `server.proxy` repassa `/api` para o backend em desenvolvimento: sem CORS nem endereço da API no código (Pausa).
- Um middleware em `configureServer` roda **antes** dos internos do Vite: o painel usa isso para gerar `dados.json` a cada pedido e deixar o Vite servir de `public/`.
- Módulo ES não roda aberto do disco (`file://`): página feita com Vite precisa de servidor.

## Ligações

[[Tecnica - React]] · [[Tecnica - Node.js]]
