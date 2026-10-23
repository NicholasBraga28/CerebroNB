# testar.ps1 - roda a suite numa worktree e imprime SO o que falhou.
# Existe porque contexto e dinheiro: saida verde de teste nao entra no chat.
#
#   .\testar.ps1 -Worktree D:\wt\tarefa
#   .\testar.ps1 -Worktree . -Cmd "npm run test:e2e"

[CmdletBinding()]
param(
    [string] $Worktree = '.',
    [string] $Cmd = 'npm test',
    [int] $Cauda = 25,
    [switch] $Tudo
)

$ErrorActionPreference = 'Continue'
$base = Split-Path -Parent $MyInvocation.MyCommand.Path
$log  = Join-Path $base "execucoes\teste-$(Get-Date -Format 'yyyyMMdd-HHmmss').log"
New-Item -ItemType Directory -Force -Path (Split-Path $log) | Out-Null

if (-not (Test-Path $Worktree)) { throw "worktree nao encontrada: $Worktree" }

# ponytail: filtro por padrao de texto, nao por parser de cada runner.
# Se um runner usar outro vocabulario, acrescente o padrao aqui em vez de
# escrever um parser por ferramenta.
# Os simbolos de falha do Jest (x de multiplicacao e os dois "x" de marcacao)
# entram por codigo: o PowerShell 5.1 le .ps1 sem BOM como ANSI e o literal
# viraria tres caracteres que nenhum runner imprime. Ver licao no cofre.
$simbolos = [string][char]0x2715 + '|' + [char]0x2717 + '|' + [char]0x00D7
$padrao = 'FAIL|FAILED|Error|ERROR|' + $simbolos + '|AssertionError|Expected|Received|' +
          'Tests:.*failed|Suites:.*failed|not ok |Exception|Traceback'

Push-Location $Worktree
try {
    $t0 = Get-Date
    & cmd /c "$Cmd 2>&1" | Tee-Object -FilePath $log | Out-Null
    $codigo = $LASTEXITCODE
} finally { Pop-Location }

$minutos = [math]::Round(((Get-Date) - $t0).TotalMinutes, 1)

if ($Tudo) {
    Get-Content $log
} elseif ($codigo -eq 0) {
    Write-Host "passou em $minutos min  ->  $log"
} else {
    $linhas = Get-Content $log
    $falhas = $linhas | Select-String -Pattern $padrao | Select-Object -ExpandProperty Line -Unique

    Write-Host "FALHOU (codigo $codigo) em $minutos min"
    Write-Host "--- linhas de falha ---"
    if ($falhas) { $falhas | ForEach-Object { Write-Host $_ } }
    else { Write-Host "(nenhuma linha casou com o padrao conhecido)" }

    Write-Host "`n--- ultimas $Cauda linhas ---"
    $linhas | Select-Object -Last $Cauda | ForEach-Object { Write-Host $_ }

    Write-Host "`nlog completo: $log   (use -Tudo para ver inteiro)"
}

exit $codigo
