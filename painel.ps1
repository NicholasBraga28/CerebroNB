# painel.ps1 - gera painel\public\dados.json a partir do cofre, do ESTADO.md
# e das execucoes do bracal. Quem chama e o servidor do painel (vite.config.js),
# a cada pedido de /dados.json; rodar na mao tambem funciona.
#
# Este arquivo e so ASCII de proposito: o PowerShell 5.1 le .ps1 sem BOM como
# ANSI, e acento em literal vira lixo. Os acentos ficam no React.

$ErrorActionPreference = 'Stop'
$base   = Split-Path -Parent $MyInvocation.MyCommand.Path
$cofre  = Join-Path $base 'cofre'
$estado = Join-Path $base 'ESTADO.md'
$exec   = Join-Path $base 'execucoes'
$saida  = Join-Path $base 'painel\public\dados.json'
$utf8   = New-Object System.Text.UTF8Encoding($false)

$Prefixos = [ordered]@{
    'Projeto - '   = 'projeto'
    'Conceito - '  = 'conceito'
    'Peca - '      = 'peca'
    'Agente - '    = 'agente'
    'Decisao - '   = 'decisao'
    'Regra - '     = 'regra'
    'Licao - '     = 'licao'
    'Pendencia - ' = 'pendencia'
    'Tecnica - '   = 'tecnica'
}

function Ler([string] $p) { [IO.File]::ReadAllText($p, $utf8) }

function Tipo-Da-Nota([string] $nome) {
    foreach ($p in $Prefixos.Keys) { if ($nome.StartsWith($p)) { return $Prefixos[$p] } }
    if ($nome -match 'Mapa') { return 'mapa' }
    return 'outro'
}

# Primeiro paragrafo de texto corrido, sem titulo, tag, tabela, citacao ou lista.
function Resumo([string] $texto, [hashtable] $titulos) {
    $buf = New-Object System.Collections.Generic.List[string]
    foreach ($l in ($texto -split "`r?`n")) {
        $t = $l.Trim()
        $pula = $t.StartsWith('#') -or $t.StartsWith('|') -or $t.StartsWith('```')
        if ($buf.Count -eq 0) {
            if (-not $t -or $pula -or $t.StartsWith('>') -or $t.StartsWith('- ')) { continue }
            $buf.Add($t)
        } else {
            if (-not $t -or $pula) { break }
            $buf.Add($t)
        }
    }
    $r = $buf -join ' '
    $r = [regex]::Replace($r, '\[\[([^\]|]+)\|([^\]]+)\]\]', '$2')
    # [[Nome do arquivo]] vira o titulo H1 da nota, que tem acento; o nome nao.
    $trocar = {
        param($m)
        $nome = ($m.Groups[1].Value -split '#')[0].Trim()
        $t = $titulos[$nome.ToLowerInvariant()]
        if ($t) { $t } else { $nome }
    }.GetNewClosure()
    $r = [regex]::Replace($r, '\[\[([^\]]+)\]\]', [System.Text.RegularExpressions.MatchEvaluator] $trocar)
    $r = [regex]::Replace($r, '\[([^\]]+)\]\([^)]+\)', '$1')
    if ($r.Length -gt 320) { $r = $r.Substring(0, 317).TrimEnd() + '...' }
    return $r
}

# Secoes fixas de uma nota de pendencia, que o painel mostra ao clicar nela.
# Os titulos tem acento ("Por que o Cerebro precisa"); casa pelo comeco em ASCII.
$SecoesDaPendencia = [ordered]@{
    falta    = '^##\s+O que falta'
    porque   = '^##\s+Por que'
    manual   = '^##\s+Resolver manualmente'
    conferir = '^##\s+Como conferir'
}

function Secoes([string] $texto) {
    $r = [ordered]@{}
    $atual = $null
    $buf = New-Object System.Collections.Generic.List[string]
    foreach ($l in ($texto -split "`r?`n")) {
        if ($l -match '^##\s') {
            if ($atual) { $r[$atual] = ($buf -join "`n").Trim() }
            $atual = $null
            $buf.Clear()
            foreach ($k in $SecoesDaPendencia.Keys) { if ($l -match $SecoesDaPendencia[$k]) { $atual = $k } }
            continue
        }
        if ($atual) { $buf.Add($l) }
    }
    if ($atual) { $r[$atual] = ($buf -join "`n").Trim() }
    return $r
}

function Ler-Cofre {
    $arquivos = @(Get-ChildItem -Path $cofre -Filter '*.md' -File)
    $nomes = @{}
    $titulos = @{}
    $textos = @{}
    foreach ($a in $arquivos) {
        $chave = $a.BaseName.ToLowerInvariant()
        $nomes[$chave] = $a.BaseName
        $textos[$chave] = Ler $a.FullName
        $h1 = [regex]::Match($textos[$chave], '(?m)^#\s+(.+?)\s*$')
        $titulos[$chave] = if ($h1.Success) { $h1.Groups[1].Value } else { $a.BaseName }
    }

    foreach ($a in $arquivos) {
        $chave = $a.BaseName.ToLowerInvariant()
        $texto = $textos[$chave]
        $liga = New-Object System.Collections.Generic.List[string]
        foreach ($m in [regex]::Matches($texto, '\[\[([^\]|#]+)')) {
            $alvo = $nomes[$m.Groups[1].Value.Trim().ToLowerInvariant()]
            if ($alvo -and $alvo -ne $a.BaseName -and -not $liga.Contains($alvo)) { $liga.Add($alvo) }
        }
        $tipo = Tipo-Da-Nota $a.BaseName
        $nota = [ordered]@{
            nome   = $a.BaseName
            titulo = $titulos[$chave]
            tipo   = $tipo
            resumo = Resumo $texto $titulos
            liga   = @($liga)
        }
        if ($tipo -eq 'pendencia') { $nota.secoes = Secoes $texto }
        # A pasta do projeto liga o arquivo que o Claude mexe a nota do projeto no grafo.
        if ($tipo -eq 'projeto') {
            # caminho inteiro (reservas-massagem/backend), para o mais especifico vencer
            $p = [regex]::Match($texto, 'projetos/([a-z0-9][a-z0-9/-]*[a-z0-9])/')
            if ($p.Success) { $nota.pasta = $p.Groups[1].Value }
        }
        $nota
    }
}

# "texto -> [[Pendencia - X]]": a nota que explica o item. A seta e U+2192;
# vai por [char] porque este arquivo e so ASCII.
$LigacaoDaPendencia = '\s*' + [char]0x2192 + '?\s*\[\[(Pendencia - [^\]]+)\]\]\s*$'

function Item-Pendente([string] $texto, [string] $origem) {
    $m = [regex]::Match($texto, $LigacaoDaPendencia)
    $t = [ordered]@{ estado = 'pendente'; texto = $texto; origem = $origem }
    if ($m.Success) {
        $t.texto = $texto.Substring(0, $m.Index).Trim()
        $t.nota  = $m.Groups[1].Value.Trim()
        $t.id    = $t.nota
    } else {
        $t.id = "$origem`:" + $texto.Substring(0, [Math]::Min(60, $texto.Length))
    }
    return $t
}

function Ler-Estado {
    $r = [ordered]@{ tarefa = $null; atualizado = $null; onde = ''; secoes = @{} }
    if (-not (Test-Path $estado)) { return $r }
    $secao = $null
    foreach ($l in ((Ler $estado) -split "`r?`n")) {
        if ($l -match '\*\*Atualizado:\*\*\s*([0-9-]+)') { $r.atualizado = $Matches[1] }
        if ($l -match '\*\*Tarefa:\*\*\s*(.+?)\s*$')     { $r.tarefa = $Matches[1] }
        if ($l -match '^##\s+(.+?)\s*$') {
            $secao = $Matches[1]
            $r.secoes[$secao] = New-Object System.Collections.Generic.List[string]
            continue
        }
        if (-not $secao) { continue }
        if ($l -match '^\s*[-*]\s+(.+)$') { $r.secoes[$secao].Add($Matches[1].Trim()) }
        elseif ($secao -match '^Onde' -and $l.Trim()) { $r.onde = ($r.onde + ' ' + $l.Trim()).Trim() }
    }
    return $r
}

# Os nomes das secoes tem acento; casa pelo comeco em ASCII.
function Itens($e, [string] $padrao) {
    foreach ($k in $e.secoes.Keys) { if ($k -match $padrao) { return @($e.secoes[$k]) } }
    return @()
}

function Ler-Execucoes {
    if (-not (Test-Path $exec)) { return }
    $agora = Get-Date
    foreach ($d in Get-ChildItem -Path $exec -Directory) {
        $partes   = $d.Name -split '-'
        $executor = if ($partes.Count -ge 3) { $partes[2] } else { '?' }
        $metaPath = Join-Path $d.FullName 'meta.json'

        if (Test-Path $metaPath) {
            $m = (Ler $metaPath) | ConvertFrom-Json
            $saiu = "$($m.saiu)"
            [ordered]@{
                estado    = 'concluida'
                titulo    = [IO.Path]::GetFileNameWithoutExtension("$($m.pedido)")
                detalhe   = "$($m.worktree)"
                origem    = 'bracal'
                executor  = "$($m.executor)"
                minutos   = $m.minutos
                arquivos  = if ($m.tocados) { @($m.tocados).Count } else { 0 }
                resultado = if ($saiu -eq '0') { 'ok' } elseif ($saiu -eq 'timeout') { 'timeout' } else { 'falhou' }
                quando    = "$($m.fim)"
            }
        } else {
            # Sem meta.json = em execucao, a menos que tenha passado do prazo: o timeout
            # padrao do bracal e 20 min. A rodada ao vivo, com relogio, vem do inicio.json
            # pela /api/atividade; esta e so a reserva para o painel sem o servidor novo.
            $viva = ($agora - $d.CreationTime).TotalMinutes -lt 30
            [ordered]@{
                estado    = if ($viva) { 'execucao' } else { 'concluida' }
                titulo    = $d.Name
                origem    = 'bracal'
                executor  = $executor
                resultado = if ($viva) { $null } else { 'interrompida' }
                quando    = $d.CreationTime.ToString('s')
            }
        }
    }
}

function Gerar {
    $e = Ler-Estado
    $tarefas = New-Object System.Collections.Generic.List[object]

    foreach ($t in @(Itens $e '^Pend'))  { $tarefas.Add((Item-Pendente $t 'pendencia')) }
    foreach ($t in @(Itens $e '^Falta')) { $tarefas.Add((Item-Pendente $t 'falta')) }
    # O que o Claude esta fazendo agora vem ao vivo do mod (/api/atividade), nao daqui.
    foreach ($x in @(Ler-Execucoes)) { if ($x) { $tarefas.Add($x) } }
    foreach ($t in @(Itens $e 'validado')) { $tarefas.Add([ordered]@{ estado = 'concluida'; texto = $t; origem = 'validado'; resultado = 'ok' }) }

    $dados = [ordered]@{
        geradoEm   = (Get-Date).ToString('s')
        atualizado = $e.atualizado
        tarefa     = $e.tarefa
        notas      = @(Ler-Cofre)
        tarefas    = $tarefas.ToArray()   # @($tarefas) estoura no PS 5.1, ver licao
        suposicoes = @(Itens $e '^Suposi')
    }

    New-Item -ItemType Directory -Force -Path (Split-Path $saida) | Out-Null
    # Grava num temporario e troca: o servidor nunca le um JSON pela metade.
    $tmp = "$saida.tmp"
    [IO.File]::WriteAllText($tmp, ($dados | ConvertTo-Json -Depth 8 -Compress), $utf8)
    Move-Item -Path $tmp -Destination $saida -Force
    return $dados
}

$d = Gerar
Write-Host ("painel: {0} notas, {1} tarefas, {2} suposicoes -> {3}" -f `
    $d.notas.Count, $d.tarefas.Count, $d.suposicoes.Count, $saida)
