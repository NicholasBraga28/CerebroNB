# Valor de domínio em dois lugares

#licao · 2026-10-23

Aplicação retroativa de [[Regra - Toda falha vira licao]] sobre um achado do [[Projeto - Pausa]].

**Erro:** o [[Projeto - Pausa frontend]] pede sessões de 30 minutos. O `.env.example` do [[Projeto - Pausa backend]] vem com 20 em `SESSION_DURATION_MINUTES` e `SLOT_STEP_MINUTES`. Com valores diferentes a API **recusa** a consulta de horários — a agenda não abre. Quem clona o repositório e segue o README sem ler o aviso em negrito monta um sistema que não funciona.

**Causa:** a duração da sessão é um valor de domínio que vive em **dois lugares sem fonte única**. O backend o trata como configuração (`.env` → banco → `/business-rules`); o frontend o trata como constante (`agenda.js`). Não há contrato entre os dois, então a coerência depende de alguém lembrar. O mesmo defeito aparece de novo no expediente: seg–sex 9h–18h está escrito na mão no front, com a mesma justificativa — "a API não informa as regras ao colaborador".

A instrução do README ("ajuste para 30") não é correção, é a forma mais fraca possível de invariante: documentação que pede disciplina humana onde devia haver mecanismo.

**Regra:** valor de domínio tem **uma** fonte. Se os dois lados precisam dele, um expõe e o outro lê — nunca os dois declaram. Quando duplicar for inevitável, a divergência tem que **falhar no boot**, com mensagem dizendo os dois valores, e não no meio de uma requisição do usuário.

**Como conferir:** subir o backend com o `.env.example` intocado e abrir a agenda. Se a tela de horários quebrar, a duplicação está ativa. Para varrer:

```
grep -rn "durationMinutes\|SESSION_DURATION\|SLOT_STEP" frontend/src backend/src
```

Se o mesmo número aparecer dos dois lados do traço, é este defeito.

**Estado:** a correção ainda é decisão do dono — ver [[Pendencia - Duracao da sessao divergente]]. A lição vale desde já; a pendência é outra coisa.

## Ligações

[[Conceito - Regras de negocio]] · [[Licao - Suite e2e inteira estoura o tempo]]
