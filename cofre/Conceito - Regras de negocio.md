# Regras de negócio

#conceito

Parâmetros do [[Projeto - Pausa backend]]. Vêm do `.env`, são gravados no banco na primeira subida da API e depois o RH altera por `PATCH /api/business-rules/:key`. **Decisão vem do banco, não do `.env`** depois da primeira subida.

| Variável | Padrão | Significado |
|---|---|---|
| `SESSION_DURATION_MINUTES` | 20 | Duração da sessão — o front exige 30, ver [[Pendencia - Duracao da sessao divergente]] |
| `SLOT_STEP_MINUTES` | 20 | Intervalo entre horários — idem |
| `BOOKING_HORIZON_DAYS` | 21 | Até quantos dias à frente se pode reservar |
| `BOOKING_MIN_NOTICE_MINUTES` | 60 | Antecedência mínima para reservar |
| `CANCELLATION_MIN_NOTICE_MINUTES` | 120 | Antecedência mínima para cancelar |
| `MAX_ACTIVE_BOOKINGS_PER_EMPLOYEE` | 1 | Reservas ativas por colaborador |
| `LATE_ARRIVAL_TOLERANCE_MINUTES` | 10 | Tolerância de atraso |
| `CHECK_IN_EARLY_MINUTES` | 15 | Quanto antes dá para fazer check-in |
| `REMINDER_LEAD_MINUTES` | 1440 | Antecedência do lembrete |
| `REMINDER_CONFIRMATION_TOLERANCE_MINUTES` | 720 | Prazo para confirmar após o lembrete |
| `WAITLIST_ACCEPTANCE_MINUTES` | 30 | Prazo para aceitar vaga da lista de espera |
| `WORK_DAYS` | 1,2,3,4,5 | Dias de expediente, 1 = segunda |
| `WORK_START` / `WORK_END` | 09:00 / 18:00 | Início e fim do expediente |
| `LUNCH_START` / `LUNCH_END` | 12:00 / 13:00 | Intervalo de almoço |

Ligado a [[Conceito - Status do atendimento]] e a [[Projeto - Pausa frontend]], que repete o expediente na mão.
