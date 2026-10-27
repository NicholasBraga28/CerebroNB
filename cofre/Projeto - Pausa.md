# Pausa — agenda de massagens

#projeto

Agenda acessível para o programa de bem-estar corporativo da **Semantix**, cujas sessões de massoterapia são atendidas por massoterapeutas com deficiência visual. Feito no Desafio de Inovação do Programa de Estágio Semantix 2026.

- **Repositório:** [reservas-massagem](https://github.com/NicholasBraga28/reservas-massagem) · público · criado 2026-10-02
- **Linguagens:** TypeScript (449 kB), JavaScript (48 kB), CSS (22 kB), PLpgSQL, Dockerfile
- **Estado:** protótipo. O frontend já consome a API de verdade, mas em modo de demonstração de identificação.
- **Partes:** [[Projeto - Pausa frontend]] e [[Projeto - Pausa backend]]

## O problema

Os terapeutas não sabem quem é o próximo atendimento, ficam parados quando alguém atrasa ou cancela, e dependem da secretária para qualquer informação da agenda. Os colaboradores sofrem de falta de visibilidade e fila de espera. Causa única: a informação da agenda fica concentrada numa pessoa e circula por canais visuais.

## Princípios

- A barreira está no processo, não na pessoa.
- [[Conceito - Paridade de informacao]]: o terapeuta sabe o mesmo que quem organiza a agenda, no mesmo momento.
- Terapeuta protagonista: ele age sobre a própria agenda, pela web com leitor de tela ou por voz (Alexa).
- Nada sobre nós sem nós: a interação é validada com os terapeutas.

**Métrica principal:** o terapeuta passa um dia inteiro de trabalho sem pedir informação a ninguém.

## Fora do repositório

A tela dedicada do terapeuta e o painel do RH ainda não existem — a API já oferece as rotas.

## Ligações

[[Conceito - Papeis e permissoes]] · [[Conceito - Status do atendimento]] · [[Conceito - Regras de negocio]] · [[Conceito - Acessibilidade]] · [[Pendencia - Duracao da sessao divergente]] · [[Tecnica - Animacao SVG para video]] (animação da logo, `_paralelos/animacao-logo`)

## Técnicas

**Pasta:** `projetos/reservas-massagem/` — junção para `C:\Users\nicho\Claude\reservas-massagem`

[[Tecnica - React]] · [[Tecnica - Vite]] · [[Tecnica - Tailwind CSS]] · [[Tecnica - Motion]] · [[Tecnica - React Aria Components]] · [[Tecnica - three.js]] · [[Tecnica - NestJS]] · [[Tecnica - Prisma]] · [[Tecnica - PostgreSQL]] · [[Tecnica - Jest]] · [[Tecnica - Docker]] · [[Tecnica - Node.js]] · [[Tecnica - TypeScript]] · [[Tecnica - Git]]
