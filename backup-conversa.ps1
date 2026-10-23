# backup-conversa.ps1 - ganchos PreCompact e SessionEnd.
# Copia a transcricao inteira antes de ela ser compactada ou de a sessao sair.
# No plano Pro, bater o teto e rotina: isto e o que te deixa reabrir.
#
# TROQUE $Destino pelo seu caminho do Drive. O padrao e local, de proposito:
# nao invento caminho de nuvem.

$Destino = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) 'conversas'

$ErrorActionPreference = 'Stop'
try {
    $entrada = [Console]::In.ReadToEnd() | ConvertFrom-Json
} catch {
    exit 0
}

$origem = $entrada.transcript_path
if (-not $origem -or -not (Test-Path $origem)) { exit 0 }

New-Item -ItemType Directory -Force -Path $Destino | Out-Null

$sessao = if ($entrada.session_id) { $entrada.session_id.Substring(0, 8) } else { 'sessao' }
$motivo = if ($entrada.hook_event_name) { $entrada.hook_event_name } else { 'copia' }
$nome   = "$(Get-Date -Format 'yyyyMMdd-HHmmss')-$sessao-$motivo.jsonl"

Copy-Item -Path $origem -Destination (Join-Path $Destino $nome) -Force
exit 0
