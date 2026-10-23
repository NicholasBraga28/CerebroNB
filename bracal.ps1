# bracal.ps1 - despacha UMA tarefa para UM executor externo, numa worktree,
# com ambiente de lista branca. Nao decide nada: a classificacao do que e
# bracal e do coordenador.
#
#   .\bracal.ps1 -Pedido .\pedido.md -Worktree D:\wt\tarefa -Executor gemini
#
# Guarda saida, erro e meta.json em execucoes\<data>-<executor>-<pid>\.

[CmdletBinding()]
param(
    [Parameter(Mandatory)][string] $Pedido,
    [Parameter(Mandatory)][string] $Worktree,
    [ValidateSet('gemini', 'omniroute')][string] $Executor = 'gemini',
    [int] $TimeoutMin = 20
)

$ErrorActionPreference = 'Stop'
$base = Split-Path -Parent $MyInvocation.MyCommand.Path

# Lista branca: o que falta, falta alto. Nada de *KEY*, *TOKEN*, *SECRET*,
# DATABASE_URL ou ANTHROPIC_*/OPENAI_* chega no filho - por construcao, nao
# por exclusao. O login do proprio executor mora em USERPROFILE/APPDATA e
# precisa passar; credencial de PROJETO e que nunca passa.
$Permitidas = @(
    'PATH', 'PATHEXT', 'SystemRoot', 'SystemDrive', 'windir',
    'TEMP', 'TMP', 'USERPROFILE', 'HOMEDRIVE', 'HOMEPATH', 'HOME',
    'APPDATA', 'LOCALAPPDATA', 'USERNAME', 'COMPUTERNAME',
    'NUMBER_OF_PROCESSORS', 'OS', 'PROCESSOR_ARCHITECTURE'
)

$Comandos = @{
    gemini    = @{ Exe = 'gemini';    Args = @('--prompt-interactive') }
    omniroute = @{ Exe = 'omniroute'; Args = @('run', 'codex') }
}

if (-not (Test-Path $Pedido))   { throw "pedido nao encontrado: $Pedido" }
if (-not (Test-Path $Worktree)) { throw "worktree nao encontrada: $Worktree" }

# Credencial de projeto na arvore e motivo para nao despachar.
$vazados = Get-ChildItem -Path $Worktree -Force -Recurse -Depth 2 `
    -Include '.env', '.env.*', '*.pem', 'id_rsa' -ErrorAction SilentlyContinue
if ($vazados) {
    throw "worktree tem credencial na arvore, despacho cancelado: $($vazados[0].FullName)"
}

$carimbo = Get-Date -Format 'yyyyMMdd-HHmmss'
$destino = Join-Path $base "execucoes\$carimbo-$Executor-$PID"
New-Item -ItemType Directory -Force -Path $destino | Out-Null
$saida = Join-Path $destino 'saida.txt'
$erro  = Join-Path $destino 'erro.txt'

$cmd = $Comandos[$Executor]
$psi = [System.Diagnostics.ProcessStartInfo]::new()
$psi.FileName               = $cmd.Exe
$psi.WorkingDirectory       = $Worktree
$psi.UseShellExecute        = $false
$psi.RedirectStandardInput  = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError  = $true
$psi.EnvironmentVariables.Clear()
foreach ($nome in $Permitidas) {
    $v = [Environment]::GetEnvironmentVariable($nome)
    if ($v) { $psi.EnvironmentVariables[$nome] = $v }
}
foreach ($a in $cmd.Args) { $psi.ArgumentList.Add($a) }

$antes = (& git -C $Worktree status --porcelain) -join "`n"
$t0 = Get-Date

$proc = [System.Diagnostics.Process]::Start($psi)
$proc.StandardInput.Write((Get-Content $Pedido -Raw))
$proc.StandardInput.Close()
$tOut = $proc.StandardOutput.ReadToEndAsync()
$tErr = $proc.StandardError.ReadToEndAsync()

if (-not $proc.WaitForExit($TimeoutMin * 60 * 1000)) {
    $proc.Kill($true)
    $estourou = $true
} else {
    $estourou = $false
}

Set-Content -Path $saida -Value $tOut.Result -Encoding utf8
Set-Content -Path $erro  -Value $tErr.Result -Encoding utf8

$depois = (& git -C $Worktree status --porcelain) -join "`n"
$tocados = @(& git -C $Worktree status --porcelain | ForEach-Object { $_.Substring(3) })

$meta = [ordered]@{
    executor  = $Executor
    comando   = "$($cmd.Exe) $($cmd.Args -join ' ')"
    pedido    = (Resolve-Path $Pedido).Path
    worktree  = (Resolve-Path $Worktree).Path
    inicio    = $t0.ToString('s')
    fim       = (Get-Date).ToString('s')
    minutos   = [math]::Round(((Get-Date) - $t0).TotalMinutes, 1)
    saiu      = if ($estourou) { 'timeout' } else { $proc.ExitCode }
    limpo     = ($antes -eq $depois)
    tocados   = $tocados
    saida     = $saida
    erro      = $erro
}
$meta | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $destino 'meta.json') -Encoding utf8

Write-Host "`n--- $destino ---"
Write-Host "saiu: $($meta.saiu)   minutos: $($meta.minutos)   arquivos tocados: $($tocados.Count)"
if ($tocados) { $tocados | ForEach-Object { Write-Host "  $_" } }
Write-Host "`nO que ele produziu e insumo. Revise antes de commitar."

if ($estourou) { exit 2 }
exit $proc.ExitCode
