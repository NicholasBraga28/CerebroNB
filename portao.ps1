# portao.ps1 - gancho Stop do CerebroNB.
# Nao deixa o turno acabar com mudanca nao commitada: para limpar o portao e
# preciso testar, revisar e commitar, que e o ciclo. Sai com 2 para bloquear
# (o stderr volta para o coordenador) ou 0 para liberar.
#
# Teto: duas tentativas por estado da arvore. Na terceira, registra em
# ESTADO.md e libera - sem isso o laco consome a janela inteira sozinho.

$ErrorActionPreference = 'Stop'
$base     = Split-Path -Parent $MyInvocation.MyCommand.Path
$contador = Join-Path $base '.cerebro-portao'
$estado   = Join-Path $base 'ESTADO.md'
$limite   = 2

function Liberar { exit 0 }

$entrada = $null
try { $entrada = [Console]::In.ReadToEnd() | ConvertFrom-Json } catch {}

# Ja estamos dentro de um laco de Stop que o proprio gancho criou: nao insiste.
if ($entrada -and $entrada.stop_hook_active) { Liberar }

# Fora de repositorio git nao ha o que vigiar.
$cwd = if ($entrada -and $entrada.cwd) { $entrada.cwd } else { (Get-Location).Path }
# O redirecionamento vai para o cmd, nao para o PowerShell: em 5.1, mandar o
# stderr de um executavel nativo para dentro do PowerShell vira ErrorRecord e,
# com ErrorActionPreference Stop, mata o script. Ver a licao do mesmo nome.
Push-Location $cwd
try {
    $sujo = & cmd /c 'git status --porcelain 2>nul'
    if ($LASTEXITCODE -ne 0) { Liberar }
} finally { Pop-Location }

if ([string]::IsNullOrWhiteSpace(($sujo -join ''))) { Liberar }

# Conta tentativas por estado da arvore: arvore mudou, contador zera.
$marca = ($sujo -join "`n")
$hash  = [BitConverter]::ToString(
    [Security.Cryptography.SHA256]::Create().ComputeHash(
        [Text.Encoding]::UTF8.GetBytes($marca))).Replace('-', '').Substring(0, 12)

$n = 0
if (Test-Path $contador) {
    $partes = (Get-Content $contador -Raw).Trim() -split '\s+'
    if ($partes.Count -eq 2 -and $partes[0] -eq $hash) { $n = [int]$partes[1] }
}
$n++

if ($n -gt $limite) {
    Remove-Item $contador -ErrorAction SilentlyContinue
    $linha = "- $(Get-Date -Format 'yyyy-MM-dd HH:mm') - portao desistiu apos $limite tentativas; mudanca nao commitada em $cwd"
    if (Test-Path $estado) { Add-Content -Path $estado -Value $linha -Encoding utf8 }
    Liberar
}

Set-Content -Path $contador -Value "$hash $n" -Encoding utf8

$arquivos = ($sujo | Select-Object -First 10) -join "`n"
$aviso = @"
PORTAO ($n de $limite): ha mudanca nao commitada em $cwd.

$arquivos

Antes de encerrar o turno:
  1. testar.ps1 -Worktree "$cwd"
  2. revisar o diff com um subagente de contexto limpo, ou /code-review
  3. commitar no ramo, so os arquivos da rodada (nunca git add -A)

Se a mudanca nao deve ser commitada, descarte ou mova para fora da arvore.
"@

[Console]::Error.WriteLine($aviso)
exit 2
