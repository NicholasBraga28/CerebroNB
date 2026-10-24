# Node.js

#tecnica

Runtime JavaScript fora do navegador.

## Onde usei

| Projeto | Versão | Para quê |
|---|---|---|
| [[Projeto - Pausa]] | 22 | o CI usa a 22; o Vite 7 exige 20.19 ou mais |
| [[Projeto - CerebroNB]] | 24.21 | painel, mod e o `tsc` por `npx` |

## O que aprendi

- `npx -y -p typescript@5.9 tsc` checa tipos sem instalar o TypeScript no projeto.
- No Windows, parar a tarefa que subiu um servidor Node não mata o processo: ele fica órfão segurando a porta. Conferir a porta depois de parar.

## Ligações

[[Tecnica - Vite]] · [[Tecnica - TypeScript]]
