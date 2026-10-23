# PowerShell acha o bash do WSL primeiro

#licao

**Erro:** teste que chama `bash` rodou no lugar errado e falhou por motivo que não tinha nada a ver com o código.

**Causa:** no `PATH` do Windows, o `bash.exe` do WSL vem antes do Git Bash. Quem escreve `bash script.sh` num script PowerShell cai na distribuição Linux, com outro filesystem e outro conjunto de ferramentas.

**Regra:** teste que chama `bash` roda pelo **Git Bash**, com caminho explícito, nunca por `bash` solto no `PATH`.

**Como conferir:**

```
(Get-Command bash).Source
```

Se devolver algo em `System32`, é o WSL.

Vale para o `testar.ps1` e para qualquer coisa que o [[Peca - Despachante bracal]] chame. Esta máquina tem as duas coisas instaladas.
