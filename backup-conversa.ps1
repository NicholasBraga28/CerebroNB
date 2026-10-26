# backup-conversa.ps1 - copia a transcricao da sessao para fora do Claude Code.
#
#   Stop (fim de cada turno)    -> espelho: conversas\sessao-<id>.jsonl, um por
#                                  sessao, sobrescrito; pula se nada mudou.
#   PreCompact / SessionEnd     -> foto: conversas\<data>-<id8>-<evento>.jsonl,
#                                  nunca sobrescrita.
#
# O Stop e o gatilho que vale: no app de desktop a sessao quase nunca e
# compactada nem termina de forma limpa, entao PreCompact e SessionEnd sao so
# reforco. Ver cofre\Licao - Gancho preso a evento que nao acontece.md.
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

$id     = if ($entrada.session_id) { "$($entrada.session_id)" } else { 'sessao' }
$evento = if ($entrada.hook_event_name) { "$($entrada.hook_event_name)" } else { 'copia' }

if ($evento -eq 'Stop') {
    $alvo = Join-Path $Destino "sessao-$id.jsonl"
    $o = Get-Item -LiteralPath $origem
    if (Test-Path -LiteralPath $alvo) {
        $a = Get-Item -LiteralPath $alvo
        # Copy-Item preserva a data de modificacao: mesma data e tamanho = mesma copia.
        if ($a.Length -eq $o.Length -and $a.LastWriteTimeUtc -eq $o.LastWriteTimeUtc) { exit 0 }
    }
    Copy-Item -LiteralPath $origem -Destination $alvo -Force
    exit 0
}

$curto = $id.Substring(0, [Math]::Min(8, $id.Length))
$nome  = "$(Get-Date -Format 'yyyyMMdd-HHmmss')-$curto-$evento.jsonl"
Copy-Item -LiteralPath $origem -Destination (Join-Path $Destino $nome) -Force
exit 0
