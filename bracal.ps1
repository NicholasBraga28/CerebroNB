# bracal.ps1 - despacha UMA tarefa para UM executor externo, numa worktree,
# com ambiente de lista branca. Nao decide nada: a classificacao do que e
# bracal e do coordenador.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File D:/CerebroNB/bracal.ps1 -Pedido <pedido.md> -Worktree <worktree>
#   (a politica do PowerShell aqui e Restricted; -Modelo escolhe o modelo do papel no agy;
#   -Executor gemini|omniroute escolhe os outros)
#
# Guarda saida, erro e meta.json em execucoes\<data>-<executor>-<pid>\. Falha do executor,
# inclusive a que impede ele de iniciar, vai para aprendizado\bracal-falhas.jsonl.

[CmdletBinding()]
param(
    [Parameter(Mandatory)][string] $Pedido,
    [Parameter(Mandatory)][string] $Worktree,
    [ValidateSet('agy', 'gemini', 'omniroute')][string] $Executor = 'agy',
    # So para o agy: um modelo por papel (D-11). Opus rascunha; Sonnet revisa, le e resume;
    # Flash so da segunda opiniao. GPT-OSS fica de fora: modelo fraco falha calado (D-10).
    [ValidateSet('claude-opus-4-6-thinking', 'claude-sonnet-4-6', 'gemini-3.8-flash-high')][string] $Modelo = 'claude-opus-4-6-thinking',
    [int] $TimeoutMin = 20
)

$ErrorActionPreference = 'Stop'
$base = Split-Path -Parent $MyInvocation.MyCommand.Path

# Lista branca: o que falta, falta alto. Nada de *KEY*, *TOKEN*, *SECRET*,
# DATABASE_URL ou ANTHROPIC_*/OPENAI_* chega no filho - por construcao, nao
# por exclusao. O login do proprio executor mora em USERPROFILE/APPDATA e
# precisa passar; credencial de PROJETO e que nunca passa. Isto limita so o
# ambiente: o executor roda como o dono, e o confinamento a worktree e do agy.
$Permitidas = @(
    'PATH', 'PATHEXT', 'SystemRoot', 'SystemDrive', 'windir',
    'TEMP', 'TMP', 'USERPROFILE', 'HOMEDRIVE', 'HOMEPATH', 'HOME',
    'APPDATA', 'LOCALAPPDATA', 'USERNAME', 'COMPUTERNAME',
    'NUMBER_OF_PROCESSORS', 'OS', 'PROCESSOR_ARCHITECTURE'
)

# agy (Antigravity CLI) e o agente de suporte de hoje (D-11): assinatura Google do dono,
# modelo fixo por papel, escolhido por ele. Testado em 2026-10-26: ele NAO le a entrada padrao, entao o pedido vai
# inteiro no -p; sem interacao, comando de terminal e negado e ele termina com 0 e saida
# vazia; listar pasta conta como comando, por isso o pedido cita os arquivos pelo nome. Ler e
# escrever dentro da worktree e liberado, inclusive no modo padrao: tarefa so de leitura
# depende do enunciado, e quem confere e o 'limpo'. O --mode plan nao serve: o Opus guarda
# a resposta num plano e so imprime "plano pronto".
# gemini/omniroute: o Gemini CLI le o pedido da entrada padrao e anexa o -p depois. Ele nao
# aceita mais conta pessoal (so chave de API), e o omniroute esta parado. O modelo e fixo
# porque o padrao do CLI ('auto') alterna para o Flash. No Windows o npm instala .cmd, e o
# CreateProcess sozinho so acha .exe.
$Instrucao = 'Execute o pedido acima. Nao rode comandos de terminal: leia e edite os arquivos pelo nome citado no pedido. Termine com a secao Fechamento.'
$Comandos = @{
    agy       = @{ Exe = (Join-Path $env:LOCALAPPDATA 'agy\bin\agy.exe'); PedidoNoArgumento = $true
                   Args = @('--model', $Modelo, '--print-timeout', "$($TimeoutMin)m") }
    gemini    = @{ Exe = 'gemini.cmd';    Args = @('-m', 'gemini-3.1-pro-preview', '--skip-trust', '-p', $Instrucao) }
    omniroute = @{ Exe = 'omniroute.cmd'; Args = @('run', 'gemini', '--model', 'bracal', '--', '--skip-trust', '-p', $Instrucao) }
}
$cmd = $Comandos[$Executor]

# --- Conferencias antes de criar qualquer coisa: erro aqui e do coordenador, sai na hora.

if (-not (Test-Path $Pedido))   { throw "pedido nao encontrado: $Pedido" }
if (-not (Test-Path $Worktree)) { throw "worktree nao encontrada: $Worktree" }
# Caminho absoluto: o ProcessStartInfo resolve o relativo contra o processo, nao contra o PowerShell.
$Pedido   = (Resolve-Path $Pedido).Path
$Worktree = (Resolve-Path $Worktree).Path
if ($Worktree.TrimEnd('\') -eq $base.TrimEnd('\')) { throw "o bracal nao roda no proprio Cerebro: use uma worktree" }

# 'limpo' e 'tocados' so dizem a verdade numa worktree git que comeca limpa, fora da main.
$dentro = & git -C $Worktree rev-parse --is-inside-work-tree
if ($LASTEXITCODE -ne 0 -or $dentro -ne 'true') { throw "worktree nao e repositorio git: $Worktree" }
$ramo = & git -C $Worktree rev-parse --abbrev-ref HEAD
if ($ramo -in @('main', 'master')) { throw "worktree esta na ${ramo}: o bracal trabalha num ramo descartavel" }
if (& git -C $Worktree status --porcelain -uall) { throw "worktree comeca suja: commite ou limpe antes do despacho" }

if ($Executor -eq 'omniroute' -and -not (Get-NetTCPConnection -LocalPort 20128 -State Listen -ErrorAction SilentlyContinue)) {
    throw "OmniRoute fora do ar: suba com .\subir-omniroute.ps1 (so nesta maquina)"
}
# O agy herda as regras "sempre permitir" que o dono salvar no uso interativo: com elas, o
# terminal deixa de ser negado no despacho.
$cfgAgy = Join-Path $env:USERPROFILE '.gemini\antigravity-cli\settings.json'
if ($Executor -eq 'agy' -and (Test-Path $cfgAgy) -and (Select-String -Path $cfgAgy -Pattern '"permissions"' -Quiet)) {
    throw "o agy tem regras de permissao salvas em $cfgAgy; revise antes de despachar"
}

# Credencial de projeto na arvore e motivo para nao despachar. No 5.1 o -Depth e ignorado
# junto com -Include, entao a busca desce a arvore inteira.
# ponytail: lenta com node_modules; excluir pastas ignoradas se pesar de verdade.
$Credenciais = '.env', '.env.*', '*.pem', '*.key', '*.pfx', '*.p12', 'id_rsa*', 'id_ed25519*', 'id_ecdsa*',
    'credentials.json', 'service-account*.json', '.npmrc', '.pypirc', '.netrc', '.git-credentials'
$vazados = Get-ChildItem -Path $Worktree -Force -Recurse -File -Include $Credenciais -ErrorAction SilentlyContinue
if ($vazados) { throw "worktree tem credencial na arvore, despacho cancelado: $($vazados[0].FullName)" }

$textoPedido = Get-Content $Pedido -Raw -Encoding UTF8
$argumentos = $cmd.Args
if ($cmd.PedidoNoArgumento) { $argumentos = @('-p', "$textoPedido`n`n$Instrucao") + $cmd.Args }
# PowerShell 5.1 (.NET Framework) nao tem ArgumentList: a linha e montada com aspas, na regra
# do Windows (CommandLineToArgvW): barras antes de aspas, e no fim, dobram.
function Aspas([string] $s) { '"' + (($s -replace '(\\*)"', '$1$1\"') -replace '(\\+)\z', '$1$1') + '"' }
$linha = ($argumentos | ForEach-Object { Aspas $_ }) -join ' '
# A linha de comando do Windows tem teto de 32767 caracteres, contados depois das aspas.
if ($linha.Length + $cmd.Exe.Length -gt 32000) { throw "pedido grande demais para a linha de comando: divida em pedidos menores" }

# --- Despacho.

$carimbo = Get-Date -Format 'yyyyMMdd-HHmmss'
$destino = Join-Path $base "execucoes\$carimbo-$Executor-$PID"
New-Item -ItemType Directory -Force -Path $destino | Out-Null
$saida = Join-Path $destino 'saida.txt'
$erro  = Join-Path $destino 'erro.txt'

# Sinal ao vivo para o painel: a rodada comecou. O meta.json, no fim, encerra o sinal.
$titulo = (($textoPedido -split "`n" | Where-Object { $_.Trim() } | Select-Object -First 1) -replace '^#+\s*', '').Trim()
$modelo = if ($cmd.Args -contains '--model') { $cmd.Args[[array]::IndexOf($cmd.Args, '--model') + 1] } else { '' }
[ordered]@{
    executor   = $Executor
    modelo     = $modelo
    titulo     = $titulo
    pedido     = $Pedido
    worktree   = $Worktree
    inicio     = [DateTimeOffset]::Now.ToUnixTimeMilliseconds()
    timeoutMin = $TimeoutMin
} | ConvertTo-Json | Set-Content (Join-Path $destino 'inicio.json') -Encoding utf8

function Gravar-Meta($saiu, [string[]] $tocados, $minutos) {
    $script:meta = [ordered]@{
        executor = $Executor
        comando  = "$($cmd.Exe) $($cmd.Args -join ' ')"
        pedido   = $Pedido
        worktree = $Worktree
        inicio   = $t0.ToString('s')
        fim      = (Get-Date).ToString('s')
        minutos  = $minutos
        saiu     = $saiu
        limpo    = ($tocados.Count -eq 0)
        tocados  = $tocados
        saida    = $saida
        erro     = $erro
    }
    $script:meta | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $destino 'meta.json') -Encoding utf8
}

# Falha nao tenta outro modelo: a tarefa volta para o coordenador e vira aprendizado.
# A revisao periodica (revisar.py) le aprendizado\bracal-falhas.jsonl e propoe a licao.
function Registrar-Falha($saiu, [string] $msg, $minutos) {
    $msg = ($msg -replace '\s+', ' ').Trim()
    if ($msg.Length -gt 600) { $msg = $msg.Substring($msg.Length - 600) }
    $falha = [ordered]@{
        quando   = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ss.fffZ')
        executor = $Executor
        comando  = "$($cmd.Exe) $($cmd.Args -join ' ')"
        saiu     = $saiu
        minutos  = $minutos
        pedido   = $Pedido
        pasta    = $destino
        erro     = $msg
    }
    $pastaAprendizado = Join-Path $base 'aprendizado'
    New-Item -ItemType Directory -Force -Path $pastaAprendizado | Out-Null
    Add-Content -Path (Join-Path $pastaAprendizado 'bracal-falhas.jsonl') -Value ($falha | ConvertTo-Json -Compress) -Encoding UTF8
    Write-Host "FALHOU ($saiu): a tarefa volta para o coordenador. Registro em aprendizado\bracal-falhas.jsonl."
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
$psi.Arguments = $linha
$psi.StandardOutputEncoding = [Text.Encoding]::UTF8
$psi.StandardErrorEncoding  = [Text.Encoding]::UTF8

$t0 = Get-Date
try {
    $proc = [System.Diagnostics.Process]::Start($psi)
} catch {
    # Executor ausente, movido ou recusado pelo Windows: a falha fica registrada, nao some.
    Set-Content -Path $erro -Value $_.Exception.Message -Encoding utf8
    Gravar-Meta 'nao-iniciou' @() 0
    Registrar-Falha 'nao-iniciou' "o executor nao iniciou: $($_.Exception.Message)" 0
    exit 126
}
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
# Um neto que herde o pipe segura a leitura depois que o filho sai: espera no maximo 30 s.
[void]($tOut.Wait(30000) -and $tErr.Wait(30000))
$textoSaida = if ($tOut.IsCompleted) { $tOut.Result } else { '' }
$textoErro  = if ($tErr.IsCompleted) { $tErr.Result } else { '' }
if (-not ($tOut.IsCompleted -and $tErr.IsCompleted)) {
    $textoErro += "`n(leitura cortada: um processo filho segurou a saida depois do fim)"
}
Set-Content -Path $saida -Value $textoSaida -Encoding utf8
Set-Content -Path $erro  -Value $textoErro  -Encoding utf8

# A worktree comecou limpa: tudo o que aparece agora, inclusive arquivo novo, foi o executor.
$tocados = @(& git -C $Worktree status --porcelain -uall | ForEach-Object { $_.Substring(3) })
# Saida vazia com codigo 0 e falha: e assim que o agy termina quando uma ferramenta e negada.
$saiu = if ($estourou) { 'timeout' }
        elseif ($proc.ExitCode -eq 0 -and -not $textoSaida.Trim()) { 'sem-saida' }
        else { $proc.ExitCode }
$minutos = [math]::Round(((Get-Date) - $t0).TotalMinutes, 1)
Gravar-Meta $saiu $tocados $minutos

Write-Host "`n--- $destino ---"
Write-Host "saiu: $saiu   minutos: $minutos   arquivos tocados: $($tocados.Count)"
if ($tocados) { $tocados | ForEach-Object { Write-Host "  $_" } }
Write-Host "`nO que ele produziu e insumo. Revise antes de commitar."

if ($saiu -ne 0) {
    $msg = if ($saiu -eq 'sem-saida' -and -not $textoErro.Trim()) {
        'saida vazia: o agy termina assim quando uma ferramenta e negada'
    } else { $textoErro }
    Registrar-Falha $saiu $msg $minutos
}

# Codigos proprios bem acima dos do executor: 124 timeout, 125 sem saida, 126 nao iniciou.
if ($saiu -eq 'timeout')   { exit 124 }
if ($saiu -eq 'sem-saida') { exit 125 }
exit $proc.ExitCode
