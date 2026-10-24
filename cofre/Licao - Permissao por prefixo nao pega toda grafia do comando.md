# Permissão por prefixo não pega toda grafia do comando

#licao · 2026-10-24

Achada ao conferir, depois da mudança para o `D:`, se as travas funcionavam de verdade. Falha minha — [[Regra - Toda falha vira licao]].

**Erro:** com o `permissions.deny` ativo, `git push` foi barrado — mas `git -C D:/CerebroNB push` **passou** e chegou ao git. Só não empurrou nada porque o repositório não tem remoto.

**Causa:** a regra `Bash(git push:*)` do `.claude/settings.json` casa pelo **começo** do comando. Qualquer grafia que não comece com `git push` escapa: `git -C <pasta> push`, `git -c x=y push`, `cd repo && git push`, um alias. E o mecanismo que devia segurar o que a política deixa passar — o `hooks/pre-push`, ver [[Decisao - D-07 Travas no harness e nao em script]] — **nunca tinha sido instalado** em repositório nenhum; estava na lista "Falta" do `ESTADO.md`.

**Regra:**

- Permissão por padrão de comando é **política**: reduz o erro comum, não fecha a porta. Trava que importa precisa do **mecanismo** no próprio alvo — no git, o `pre-push`.
- Mecanismo previsto e não instalado não protege nada: instalar o `pre-push` faz parte de criar ou adotar qualquer repositório do Cérebro, não uma tarefa para depois.
- Teste de trava se faz tentando a ação proibida por **mais de uma grafia**, num alvo inofensivo.

**Como conferir:**

```
git -C <repo> push <remoto-descartável> main
```

com um remoto de teste local (`git init --bare` numa pasta temporária). Tem que responder `push bloqueado pelo CerebroNB` e o remoto não pode receber nada. Instalado no repositório do Cérebro em 2026-10-24 e testado assim.

**Falta:** instalar o `pre-push` nos repositórios dos projetos — hoje só o do próprio Cérebro tem.

## Ligações

[[Regra - Push so com OK citando o hash]] · [[Peca - Travas no harness]] · [[Licao - Gancho so vale na pasta onde a sessao abre]]
