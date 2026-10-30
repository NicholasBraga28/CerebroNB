---
name: fechar
description: Fecha a sessão sem perder o fio — reescreve um RETOMAR.md curto com só o essencial para continuar, atualiza o ESTADO.md, commita e manda o dono abrir uma sessão nova. Use quando o mod avisar que o contexto ou a cota de 5 h estão altos, ao terminar uma tarefa, ou quando o dono pedir.
---

# Fechar

Cada turno reenvia a conversa inteira; uma sessão longa encarece todas as mensagens seguintes. A sessão nova não relê a conversa: lê o `RETOMAR.md`, que a memória manda abrir primeiro. Ele só economiza se for curto, por isso tem molde e teto.

## Passos

1. **Revisão antes de fechar.** Se a sessão commitou e ninguém revisou esses commits, rode `/atacar` neles antes (no Antigravity, ver a skill). Achado que sobrar e não for consertado agora vira Pendência.
2. **Reescreva o `RETOMAR.md` inteiro**, no máximo 40 linhas, neste molde:

   ```markdown
   # Retomar — <data>, sessão <8 primeiros caracteres do id>

   ## Em andamento
   <a tarefa em uma ou duas linhas, ou "nada: a última tarefa fechou">

   ## Próximo passo exato
   <o arquivo e o comando, ou a pergunta que espera o dono>

   ## Já conferido (não refazer)
   - <o que foi testado ou verificado, e como>

   ## Decidido nesta sessão
   - <uma linha> → [[Decisao - ...]]

   ## Arquivos que importam
   - `<caminho>` — <por quê, em meia linha>
   ```

   - **Nada do que o git já guarda.** O que foi commitado está no `git log`; aqui vai só o que ele não diz.
   - **Uma linha por item.** O que precisa de mais vai para o cofre (decisão, lição, pendência) ou para a memória, e aqui fica só o link.
   - **Sem histórico.** O arquivo é sobrescrito, não acumulado.
3. **Reescreva o `ESTADO.md`**: o que foi feito, o que falta, as suposições e as pendências.
4. **Commite os dois**, com os arquivos nomeados.
5. **Diga ao dono, em três linhas:**
   - o que ficou pronto;
   - o próximo passo;
   - "abra uma sessão nova; ela começa pelo `RETOMAR.md`".

   Com a cota de 5 h em 85% ou mais, diga também quando a janela renova (`get_usage` no app, `/usage` no terminal). O dono arquiva a sessão velha quando quiser; o que importa dela já está em arquivo.

## Na sessão nova

A memória manda ler o `RETOMAR.md` primeiro. Leia ele e o `ESTADO.md`, e mais nada até o pedido do dono dizer o que abrir. A transcrição antiga não se lê: se faltar um detalhe, `revisar.py` ou `grep` no backup, nunca o arquivo cru.
