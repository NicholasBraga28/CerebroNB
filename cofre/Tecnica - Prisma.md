# Prisma

#tecnica

ORM e migrações para o banco.

## Onde usei

| Projeto | Versão | Para quê |
|---|---|---|
| [[Projeto - Pausa backend]] | — | schema, migrações e seeds do PostgreSQL |

## O que aprendi

- `prisma:deploy` aplica as migrações existentes; `prisma:migrate` cria uma nova. Trocar um pelo outro em produção é o erro clássico.
- Seeds separados por propósito: `db:bootstrap` cria o primeiro admin, `db:seed-demo` os usuários e agendas de demonstração.

## Ligações

[[Tecnica - PostgreSQL]] · [[Tecnica - NestJS]]
