# Backup no Drive

#pendencia

O backup de conversa já roda no fim de cada turno, mas grava em `D:\CerebroNB\conversas\`, no mesmo disco do resto.

## O que falta

Trocar o destino do `backup-conversa.ps1` para uma pasta do Google Drive para computador.

## Por que o Cérebro precisa

As conversas são a matéria-prima da [[Peca - Revisao periodica]]: é delas que saem as lições que o Cérebro não teria como reconstruir. Hoje a cópia e o original estão na mesma máquina — se o `D:` falhar, perde-se os dois juntos. O desenho original já previa o Drive; ficou local de propósito, porque eu não invento caminho de nuvem.

## Resolver manualmente

1. Se ainda não tiver, instale o Google Drive para computador e entre com a sua conta.
2. Descubra a letra do Drive no Explorador (por exemplo `G:\Meu Drive`).
3. Crie a pasta `CerebroNB\conversas` dentro dele.
4. No `D:\CerebroNB\backup-conversa.ps1`, troque a linha do `$Destino` por `$Destino = 'G:\Meu Drive\CerebroNB\conversas'`, com a sua letra.
5. O caminho precisa ser só ASCII — sem acento —, porque o PowerShell 5.1 lê o script como ANSI. Ver [[Licao - ps1 sem BOM vira ANSI no PowerShell 5]].

## Como conferir

Depois de um turno qualquer, a pasta do Drive tem `sessao-<id>.jsonl` com o horário daquele turno, e o ícone de sincronização fica verde.

## Ligações

[[Licao - Gancho preso a evento que nao acontece]]
