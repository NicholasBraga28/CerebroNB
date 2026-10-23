# Status do atendimento

#conceito

A máquina de estados do [[Projeto - Pausa backend]]. As transições permitidas ficam em `src/appointments/appointment-status.ts`.

Caminho normal:

`BOOKED` → `CONFIRMED` → `CHECKED_IN` → `IN_PROGRESS` → `COMPLETED`

Saídas:

- `POSSIBLE_NO_SHOW` — passou a tolerância de atraso (`LATE_ARRIVAL_TOLERANCE_MINUTES`)
- `NO_SHOW` — não apareceu
- `CANCELLED` — cancelado dentro da antecedência mínima
- `RELEASED` — vaga devolvida, vai para a lista de espera

O módulo `attendance` é quem avança os estados por rotina automática: tolerância de atraso e conclusão.

Ligado a [[Conceito - Regras de negocio]], que é de onde vêm os prazos.
