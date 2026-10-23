# stderr nativo mata o script no PowerShell 5

#licao · 2026-10-23

Pega no autoteste do [[Peca - Portao de revisao]], antes de o portão entrar em uso. Falha minha, não do projeto — [[Regra - Toda falha vira licao]].

**Erro:** o `portao.ps1` saía com código 1 quando rodado fora de um repositório git, em vez de liberar com 0. Os outros 8 casos do autoteste passavam.

**Causa:** `& git status --porcelain 2>$null`. No Windows PowerShell 5.1, redirecionar o stderr de um **executável nativo** para dentro do PowerShell não descarta nada — cada linha vira um `ErrorRecord` (NativeCommandError). Com `$ErrorActionPreference = 'Stop'` no topo, é erro terminante: o `fatal: not a git repository` matava o script antes da linha que tratava justamente esse caso.

O traiçoeiro é que falha **só no caminho de erro** — o que o `2>$null` existia para tratar. Num gancho, esse caminho roda todo turno.

**Regra:** descarte de stderr de executável nativo vai pelo `cmd`, não pelo PowerShell:

```powershell
$saida = & cmd /c 'git status --porcelain 2>nul'
```

O `$LASTEXITCODE` continua sendo o do comando. E todo script de gancho ganha caso de teste **no caminho de erro**, não só no de sucesso.

**Como conferir:** rodar o gancho de propósito fora de um repositório git, ou com o executável ausente do `PATH`, e esperar o código de saída de liberação. Varredura:

```
grep -rn '2>\$null' *.ps1
```

Qualquer ocorrência ao lado de executável nativo é este defeito.

## Ligações

[[Licao - PowerShell acha o bash do WSL primeiro]] — mesma família: o comando estava certo, o ambiente em volta é que mudou o resultado. · [[Licao - Heredoc longo quebra no Bash]]
