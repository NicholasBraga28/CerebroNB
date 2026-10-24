# Caminho tem mais de uma grafia

#licao · 2026-10-24

Pega pela revisão de contexto limpo da infraestrutura da revisão, logo depois da mudança para o `D:`. Falha minha — [[Regra - Toda falha vira licao]].

**Erro:** depois que o CerebroNB foi para `D:\CerebroNB`, o `revisar.py` deixou de achar qualquer transcrição. `python -I revisar.py`, que é o passo 1 da revisão e o que a tarefa semanal rodaria, imprimia "nenhuma transcrição encontrada" — e o `--marcar` ainda avançava o marcador sem nada lido. A constante `NATIVO` continuava apontando para `~/.claude/projects/C--Users-nicho-Claude-cerebronb`, que nunca existiu.

**Causa:** na mudança, procurei os caminhos antigos só nas formas com barra — `Claude\cerebronb` e `Claude/cerebronb`. O Claude Code escreve o nome da pasta de sessões trocando tudo o que não é letra ou número por traço: `C:\Users\nicho\Claude\cerebronb` vira `C--Users-nicho-Claude-cerebronb`. Essa grafia passou pela busca. E o caminho estava **digitado** no script, então envelheceu no dia em que o projeto mudou de lugar.

**Regra:**

- Caminho que depende de onde o projeto mora é **derivado** do lugar do script, nunca digitado. O `revisar.py` agora calcula `NATIVO` a partir da própria pasta: `D:\CerebroNB` → `D--CerebroNB`.
- Numa mudança de pasta, procurar **todas** as grafias do caminho antigo: com barra invertida, com barra normal, com traços no lugar dos separadores, e escapado em JSON (`\\`).
- Script que lê "as transcrições" e acha zero não está ok: zero fontes é erro, não resultado vazio.

**Como conferir:**

```
grep -rnE "Users-nicho-Claude-cerebronb|Claude[\\/]+cerebronb" --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=revisoes .
```

Sem resultado fora do que é histórico (lições e pendências que contam o que aconteceu). E `python -I revisar.py` tem que listar os `.jsonl` de `~/.claude/projects/D--CerebroNB` na seção Fontes.

## Ligações

[[Licao - Gancho so vale na pasta onde a sessao abre]] — a mesma família: o lugar de onde as coisas são lidas depende de onde a sessão abre. · [[Peca - Revisao periodica]]
