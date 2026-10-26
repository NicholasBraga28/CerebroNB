# bracal.ps1 - despacha UMA tarefa para UM executor externo, numa worktree,
# com ambiente de lista branca. Nao decide nada: a classificacao do que e
# bracal e do coordenador.
#
#   .\bracal.ps1 -Pedido .\pedido.md -Worktree D:\wt\tarefa            (agy, o padrao)
#   .\bracal.ps1 -Pedido .\pedido.md -Worktree D:\wt\tarefa -Executor gemini
#
# Guarda saida, erro e meta.json em execucoes\<data>-<executor>-<pid>\.

[CmdletBinding()]
param(
    [Parameter(Mandatory)][string] $Pedido,
    [Parameter(Mandatory)][string] $Worktree,
    [ValidateSet('agy', 'gemini', 'omniroute')][string] $Executor = 'agy',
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

# agy (Antigravity CLI) e o bracal de hoje (D-10): assinatura Google do dono, modelo fixo
# escolhido por ele. Testado em 2026-10-26: ele NAO le a entrada padrao, entao o pedido vai
# inteiro no -p; sem interacao, comando de terminal e negado e ele termina com 0 e saida
# vazia; listar pasta conta como comando, por isso o pedido cita os arquivos pelo nome. Ler e
# escrever dentro da worktree e liberado. O --mode plan nao serve: o Opus guarda a resposta
# num plano e so imprime "plano pronto".
# gemini/omniroute: o Gemini CLI le o pedido da entrada padrao e anexa o -p depois. Ele nao
# aceita mais conta pessoal (so chave de API), e o omniroute esta parado. O modelo e fixo
# porque o padrao do CLI ('auto') alterna para o Flash. No Windows o npm instala .cmd, e o
# CreateProcess sozinho so acha .exe.
$Instrucao = 'Execute o pedido acima. Nao rode comandos de terminal: leia e edite os arquivos pelo nome citado no pedido. Termine com a secao Fechamento.'
$Comandos = @{
    agy       = @{ Exe = (Join-Path $env:LOCALAPPDATA 'agy\bin\agy.exe'); PedidoNoArgumento = $true
                   Args = @('--model', 'claude-opus-4-6-thinking', '--print-timeout', "$($TimeoutMin)m") }
    gemini    = @{ Exe = 'gemini.cmd';    Args = @('-m', 'gemini-3.1-pro-preview', '--skip-trust', '-p', $Instrucao) }
    omniroute = @{ Exe = 'omniroute.cmd'; Args = @('run', 'gemini', '--model', 'bracal', '--', '--skip-trust', '-p', $Instrucao) }
}

if (-not (Test-Path $Pedido))   { throw "pedido nao encontrado: $Pedido" }
if (-not (Test-Path $Worktree)) { throw "worktree nao encontrada: $Worktree" }
if ($Executor -eq 'omniroute' -and -not (Get-NetTCPConnection -LocalPort 20128 -State Listen -ErrorAction SilentlyContinue)) {
    throw "OmniRoute fora do ar: suba com .\subir-omniroute.ps1 (so nesta maquina)"
}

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
$textoPedido = Get-Content $Pedido -Raw -Encoding UTF8
$argumentos = $cmd.Args
if ($cmd.PedidoNoArgumento) {
    # A linha de comando do Windows tem teto de 32767 caracteres.
    if ($textoPedido.Length -gt 24000) { throw "pedido grande demais para ir no -p: divida em pedidos menores" }
    $argumentos = @('-p', "$textoPedido`n`n$Instrucao") + $cmd.Args
}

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
# PowerShell 5.1 (.NET Framework) nao tem ArgumentList: a linha e montada com aspas, na regra
# do Windows (CommandLineToArgvW): barras antes de aspas, e no fim, dobram.
function Aspas([string] $s) { '"' + (($s -replace '(\\*)"', '$1$1\"') -replace '(\\+)$', '$1$1') + '"' }
$psi.Arguments = ($argumentos | ForEach-Object { Aspas $_ }) -join ' '
$psi.StandardOutputEncoding = [Text.Encoding]::UTF8
$psi.StandardErrorEncoding  = [Text.Encoding]::UTF8

$antes = (& git -C $Worktree status --porcelain) -join "`n"
$t0 = Get-Date

$proc = [System.Diagnostics.Process]::Start($psi)
if (-not $cmd.PedidoNoArgumento) {
    # Entrada em UTF-8 de verdade: no 5.1 o StandardInput usa a pagina de codigo do console.
    $bytes = [Text.Encoding]::UTF8.GetBytes($textoPedido)
    $proc.StandardInput.BaseStream.Write($bytes, 0, $bytes.Length)
}
$proc.StandardInput.Close()
$tOut = $proc.StandardOutput.ReadToEndAsync()
$tErr = $proc.StandardError.ReadToEndAsync()

if (-not $proc.WaitForExit($TimeoutMin * 60 * 1000)) {
    cmd /c "taskkill /PID $($proc.Id) /T /F >nul 2>nul"   # Kill($true) nao existe no 5.1
    $estourou = $true
} else {
    $estourou = $false
}

Set-Content -Path $saida -Value $tOut.Result -Encoding utf8
Set-Content -Path $erro  -Value $tErr.Result -Encoding utf8

$depois = (& git -C $Worktree status --porcelain) -join "`n"
$tocados = @(& git -C $Worktree status --porcelain | ForEach-Object { $_.Substring(3) })

# Saida vazia com codigo 0 e falha: e assim que o agy termina quando uma ferramenta e negada.
$saiu = if ($estourou) { 'timeout' }
        elseif ($proc.ExitCode -eq 0 -and -not ($tOut.Result + '').Trim()) { 'sem-saida' }
        else { $proc.ExitCode }

$meta = [ordered]@{
    executor  = $Executor
    comando   = "$($cmd.Exe) $($cmd.Args -join ' ')"
    pedido    = (Resolve-Path $Pedido).Path
    worktree  = (Resolve-Path $Worktree).Path
    inicio    = $t0.ToString('s')
    fim       = (Get-Date).ToString('s')
    minutos   = [math]::Round(((Get-Date) - $t0).TotalMinutes, 1)
    saiu      = $saiu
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

# Falha nao tenta outro modelo: a tarefa volta para o coordenador e vira aprendizado.
# A revisao periodica (revisar.py) le aprendizado\bracal-falhas.jsonl e propoe a licao.
if ($meta.saiu -ne 0) {
    $msg = (($tErr.Result + '') -replace '\s+', ' ').Trim()
    if ($msg.Length -gt 600) { $msg = $msg.Substring($msg.Length - 600) }
    $falha = [ordered]@{
        quando   = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ss.fffZ')
        executor = $Executor
        comando  = $meta.comando
        saiu     = $meta.saiu
        minutos  = $meta.minutos
        pedido   = $meta.pedido
        pasta    = $destino
        erro     = $msg
    }
    $pastaAprendizado = Join-Path $base 'aprendizado'
    New-Item -ItemType Directory -Force -Path $pastaAprendizado | Out-Null
    Add-Content -Path (Join-Path $pastaAprendizado 'bracal-falhas.jsonl') -Value ($falha | ConvertTo-Json -Compress) -Encoding UTF8
    Write-Host "FALHOU ($($meta.saiu)): a tarefa volta para o coordenador. Registro em aprendizado\bracal-falhas.jsonl."
}

if ($estourou) { exit 2 }
if ($saiu -eq 'sem-saida') { exit 3 }
exit $proc.ExitCode
