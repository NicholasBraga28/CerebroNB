# Papéis e permissões

#conceito

Os quatro papéis do [[Projeto - Pausa backend]]. `ADMIN` herda `HR`.

| Papel | O que pode fazer |
|---|---|
| `EMPLOYEE` colaborador | Ver horários livres, reservar, cancelar, ver as próprias reservas, lista de espera, check-in |
| `THERAPIST` terapeuta | Ver a própria agenda, bloquear horários, iniciar e finalizar atendimentos |
| `HR` RH | Cadastrar usuários e salas, montar agendas, editar regras de negócio, relatórios e auditoria |
| `ADMIN` | Tudo o que o RH faz |

No protótipo a identificação é pelo cabeçalho `x-user-id`, sem sessão — ver [[Projeto - Pausa backend]].

Ligado a [[Conceito - Paridade de informacao]]: o papel do terapeuta existe para que ele não dependa de ninguém para saber da própria agenda.
