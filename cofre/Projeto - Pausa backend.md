# Pausa — backend

#projeto

API do [[Projeto - Pausa]]. Importado de [A949604/projeto-estagio](https://github.com/A949604/projeto-estagio), commit `578f95a`, com documentação, testes e CI.

- **Pilha:** NestJS 11, Prisma, PostgreSQL 17, class-validator, helmet, Jest, Docker
- **Convenções:** `backend/AGENTS.md` — código em inglês com glossário do domínio, textos ao usuário em português, Conventional Commits citando ticket e requisito, TDD nas regras de negócio, sem comentários no código
- **CI:** `.github/workflows/backend-ci.yml` roda lint, formatação, unitários, build e e2e com PostgreSQL de testes, a cada push na `main` e em PR

## Módulos

| Módulo | Responsabilidade |
|---|---|
| `auth` | Identificação, papéis, `GET /me`, usuários de demonstração |
| `users` · `rooms` · `schedules` | Cadastros do RH; agenda por sala, protegida contra alterar período que já tem atendimento |
| `booking` · `waitlist` | Horários livres, reserva, cancelamento, lista de espera |
| `appointments` · `attendance` | Máquina de estados e rotinas de tolerância de atraso e conclusão |
| `therapist` | Agenda própria, bloqueios, início e fim do atendimento |
| `notifications` · `business-rules` · `reports` · `audit` | Canal de aviso, parâmetros editáveis pelo RH, KPIs, auditoria |
| `alexa` | Skill da Alexa e código de pareamento por terapeuta |
| `admin` | Bloqueios, disponibilidade, auditoria e KPIs do RH |

Está em reorganização: `booking/` vai se dividir em `appointments/`, `schedules/`, `waitlist/` e `attendance/`.

## Identificação

`AUTH_MODE=header` no protótipo: o usuário vem no cabeçalho `x-user-id`, sem sessão, e `GET /api/auth/demo-users` lista quem pode ser escolhido (decisão D-12 do projeto, a tela "Entrar como…"). `AUTH_MODE=google` está no roadmap.

## Documentação

`backend/docs/`: `requisitos.md` (o contrato do projeto), `roadmap.md`, specs dos épicos EP-01 (modelo de dados), EP-02 (identificação e papéis), EP-03 (cadastros do RH), EP-04 (agendamento), EP-05 (presença e jobs) e EP-08 (relatórios e auditoria), tickets por épico, roadmap da Alexa, `agents/domain.md` e `agents/issue-tracker.md`. `backend/CONTEXT.md` traz domínio, decisões e a máquina de estados.

## Ligações

[[Conceito - Papeis e permissoes]] · [[Conceito - Status do atendimento]] · [[Conceito - Regras de negocio]]

## Técnicas

**Pasta:** `projetos/reservas-massagem/backend/` — junção para `C:\Users\nicho\Claude\reservas-massagem`

[[Tecnica - NestJS]] · [[Tecnica - Prisma]] · [[Tecnica - PostgreSQL]] · [[Tecnica - Jest]] · [[Tecnica - Docker]] · [[Tecnica - TypeScript]] · [[Tecnica - Node.js]]
