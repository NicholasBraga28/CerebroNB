# Pausa — frontend

#projeto

Site de reservas do colaborador, parte do [[Projeto - Pausa]].

- **Pilha:** React 19, Vite 7, Tailwind CSS 4, Motion, React Aria Components, three.js, lucide-react
- **Fluxo:** primeira tela com a logo em 3D → agenda em quatro etapas (terapeuta, dia, horário, dados) → confirmação com código
- **Temas:** Automático, Claro, Escuro e Alto contraste, num seletor único na barra do topo, salvo no navegador

## Identidade

Open Sans em todo o site, títulos em negrito semicondensado; Instrument Serif só no título da primeira tela. Paleta `#5A179A`, `#A07BF6`, `#CBBAFF`, `#DED6FF`, `#FFFFFF`, em variáveis CSS com valor próprio por tema em `src/styles.css`.

> A cor `#A07BF6` da Pausa é a mesma que este cofre usa como accent e como cor da tag #projeto.

## Arquivos que importam

`App.jsx` (a agenda inteira), `Hero.jsx`, `ThemeSwitch.jsx`, `LogoWire.jsx` e `three-canvas.js` (cenas 3D carregadas sob demanda, pausadas fora da tela e paradas com "reduzir movimento"), `api.js`, `agenda.js` e `agenda.check.js` — a checagem que roda com `npm run check`.

## Integração

1. `GET /api/auth/demo-users` → filtra os colaboradores para o campo **Nome**
2. `GET /api/booking/availability?...&durationMinutes=30` com `x-user-id`
3. `POST /api/booking/appointments` com `startsAt`, `endsAt`, `therapistId` e `roomId`

Erros da API aparecem no formulário; API fora do ar mostra aviso com **Tentar de novo**.

## Dívidas conhecidas

- O expediente da barra do dia está fixo no front (seg–sex, 9h–18h) porque a API não informa as regras ao colaborador. Se o RH mudar, ajustar `agenda.js`.
- E-mail e telefone são pedidos no formulário, mas a rota de reserva não os recebe — não são enviados nem guardados.
- [[Pendencia - Duracao da sessao divergente]].

## Ligações

[[Conceito - Acessibilidade]] · [[Projeto - Pausa backend]]

## Técnicas

**Pasta:** `projetos/reservas-massagem/frontend/` — junção para `C:\Users\nicho\Claude\reservas-massagem`

[[Tecnica - React]] · [[Tecnica - Vite]] · [[Tecnica - Tailwind CSS]] · [[Tecnica - Motion]] · [[Tecnica - React Aria Components]] · [[Tecnica - three.js]] · [[Tecnica - Node.js]]
