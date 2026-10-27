# /cerebro sobe o servidor do painel

#pendencia

Pedido do dono em 2026-10-27, adiado por ele: o comando `/cerebro`, além de abrir o painel lateral do mod, deve subir o servidor do painel (`npm run dev` em `painel/`, porta 8765).

## O que falta

No `mods/cerebro/hooks/register.tsx`, no `command.run` do `cerebro`:

1. Conferir se a 8765 já tem servidor; se tiver, não subir outro (regra do servidor órfão no `CLAUDE.md`).
2. Se não tiver, subir o `vite` em `D:/CerebroNB/painel`.
3. Responder com o endereço http://127.0.0.1:8765.
4. Subir a versão do mod e reinstalar no fim de um turno, não no meio ([[Licao - Recarregar o mod apaga a memoria dele]]).

O que já se sabe da API do mod:

- `$.process.run` espera o processo terminar (30 s por padrão, 10 min no máximo), então não serve para servidor.
- `$.process.spawn` mantém o processo vivo depois do comando, mas ele morre quando o módulo descarrega: fim da sessão ou recarga do mod.
- Para o servidor sobreviver à sessão, é preciso iniciá-lo destacado (por exemplo `cmd /c start`). Isso é decisão de desenho: servidor que vive com a sessão, ou que fica rodando sozinho.

## Por que o Cérebro precisa

Hoje o painel só aparece se alguém lembra de rodar `npm run dev`, e o servidor some quando a tarefa que o subiu é encerrada. Com o `/cerebro` subindo tudo, o painel fica a um comando de distância.

## Resolver manualmente

Rode `npm run dev` em `D:\CerebroNB\painel` e abra http://127.0.0.1:8765.

## Como conferir

Com a 8765 livre, rode `/cerebro` numa sessão nova: o painel lateral abre e http://127.0.0.1:8765 responde. Rodando `/cerebro` de novo, continua um servidor só na porta.

## Ligações

[[Peca - Painel]] · [[Agente - Claude Pro coordenador]]
