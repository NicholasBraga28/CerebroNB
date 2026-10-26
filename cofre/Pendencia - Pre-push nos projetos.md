# Pre-push nos projetos

#pendencia

O `hooks/pre-push` — push só com o hash citado — está instalado e testado no repositório do Cérebro, mas em nenhum projeto.

## O que falta

Instalar o `pre-push` no `reservas-massagem`, o único projeto com git hoje, e deixar a instalação como passo fixo do `/projeto` para os próximos.

## Por que o Cérebro precisa

A trava de push tem duas camadas: a permissão do Claude Code, que barra `git push`, e o `pre-push`, que barra no próprio git. A permissão casa pelo começo do comando, então `git -C projetos/reservas-massagem push` passa por ela — ver [[Licao - Permissao por prefixo nao pega toda grafia do comando]]. Sem o `pre-push` no projeto, um push da Pausa para o GitHub sai sem o seu OK com o hash, e isso fere a [[Regra - Push so com OK citando o hash]].

## Resolver manualmente

No Git Bash:

1. `cp D:/CerebroNB/hooks/pre-push D:/CerebroNB/projetos/reservas-massagem/.git/hooks/pre-push`
2. `chmod +x D:/CerebroNB/projetos/reservas-massagem/.git/hooks/pre-push`

Para empurrar depois, você cita o hash: `CEREBRO_OK=$(git rev-parse HEAD) git push`.

## Como conferir

Num remoto descartável, o push tem de ser barrado:

1. `git init --bare /tmp/remoto-teste.git`
2. `git -C D:/CerebroNB/projetos/reservas-massagem push /tmp/remoto-teste.git HEAD` — responde `push bloqueado pelo CerebroNB`.

## Ligações

[[Peca - Travas no harness]] · [[Projeto - Pausa]]
