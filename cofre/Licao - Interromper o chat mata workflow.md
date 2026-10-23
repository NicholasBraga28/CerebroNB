# Interromper o chat mata workflow

#licao

**Erro:** interromper a sessão no meio e assumir que o trabalho despachado continua.

**Causa:** workflow em andamento morre com a interrupção do chat. O que estava no meio não termina nem avisa.

**Regra:** depois de interromper, **conferir e retomar** — nunca presumir estado. E não dar como feito o que um agente relatou: olhar o resultado ou o diff.

**Como conferir:** o `ESTADO.md` diz onde a tarefa parou; o `git status` da worktree diz se o diff está pela metade.

No CerebroNB isso virou peça, não disciplina: o `ESTADO.md` é reescrito por hook em `Stop` e `PreCompact`, ver [[Peca - Estado e pendencias]] e [[Peca - Portao de revisao]]. No Pro a interrupção por limite deixa de ser acidente e passa a ser rotina — ver [[Regra - Tarefa cabe em cinco horas]].
