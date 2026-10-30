import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionMeasureInput } from 'claude-code'

import type { Execucao, Registro, Retrato, Ultima } from '../types'
import { avisoDeGasto } from './gasto.ts'
import { comecarTurno, ehCerebro, iniciar, olharFila, registrarFerramenta, retratoVivo, terminarTurno, turnoAberto } from './vivo.ts'

const PANE = 'cerebro'
const TITULO = 'Cérebro'
const retrato = atom({ plugin: 'cerebro', key: 'retrato' } as const, null)
const vivo = atom({ plugin: 'cerebro', key: 'vivo' } as const, null)

const publicarVivo = ($: EngineInterface) => update($, vivo, () => retratoVivo())
const descreve = (u: Ultima | null) => (u ? `${u.ferramenta} ${u.alvo.split('/').pop() ?? ''}`.trim() : 'pensando')

// Onde o CerebroNB mora: a pasta da sessão, se for ele; senão D:\CerebroNB.
const CANDIDATAS = ['.', 'D:/CerebroNB']
// ponytail: piso fixo, 15% dos 7,9 GB desta máquina; ajuste se trocar de máquina.
const PISO_RAM_GB = 1.2
const A_CADA_MS = 20_000
const LIMITE_SUPOSICOES = 5

async function acharRaiz($: EngineInterface) {
  for (const c of CANDIDATAS) {
    if (await $.fs.exists(`${c}/ESTADO.md`).catch(() => false)) return c
  }
  return null
}

// Itens de uma seção "## Nome" do ESTADO.md.
function secao(texto: string, nome: RegExp) {
  const itens: string[] = []
  let dentro = false
  for (const linha of texto.split(/\r?\n/)) {
    const h = linha.match(/^##\s+(.+)/)
    if (h) { dentro = nome.test(h[1] ?? ''); continue }
    const item = dentro ? linha.match(/^\s*[-*]\s+(.+)/)?.[1] : undefined
    if (item) itens.push(item)
  }
  return itens
}

const tituloDe = (item: string) =>
  (item.match(/^\*\*(.+?)\*\*/)?.[1] ?? item.split(' — ')[0] ?? item).replace(/`/g, '').trim()

async function ram($: EngineInterface) {
  const r = await $.process.run(
    ['powershell', '-NoProfile', '-Command',
      '$o = Get-CimInstance Win32_OperatingSystem; "$($o.FreePhysicalMemory) $($o.TotalVisibleMemorySize)"'],
    { timeoutMs: 15_000 },
  ).catch(() => null)
  const [livre, total] = (r?.stdout ?? '').trim().split(/\s+/).map(Number)
  const gb = (kb: number | undefined) =>
    (kb !== undefined && Number.isFinite(kb) && kb > 0 ? Math.round(kb / 1024 / 1024 * 10) / 10 : null)
  return { livre: gb(livre), total: gb(total) }
}

// execucoes\<aaaaMMdd-HHmmss>-<executor>-<pid>\meta.json, gravado pelo bracal.ps1 no fim.
async function execucoes($: EngineInterface, raiz: string, agora: number): Promise<Execucao[]> {
  const entradas = await $.fs.list(`${raiz}/execucoes`).catch(() => [])
  const pastas = entradas.filter(x => x.kind === 'dir').map(x => x.name).sort().reverse().slice(0, 5)
  const lista: Execucao[] = []
  for (const nome of pastas) {
    const [d = '', h = '', executor = '?'] = nome.split('-')
    const quando = `${d.slice(6, 8)}/${d.slice(4, 6)} ${h.slice(0, 2)}:${h.slice(2, 4)}`
    const meta = await $.fs.read(`${raiz}/execucoes/${nome}/meta.json`)
      .then(t => JSON.parse(t.replace(/^\uFEFF/, '')))
      .catch(() => null)
    if (!meta) {
      // Sem meta.json o bracal ainda roda, a menos que a pasta seja velha demais.
      const inicio = new Date(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8), +h.slice(0, 2), +h.slice(2, 4)).getTime()
      const viva = agora - inicio < 3 * 3600_000
      lista.push({ quando, executor, modo: '—', saiu: viva ? 'rodando' : 'interrompida', alerta: viva ? undefined : 'sem meta.json' })
      continue
    }
    const saiu = String(meta.saiu)
    lista.push({
      quando,
      executor: String(meta.executor ?? executor),
      modo: meta.limpo ? 'leitura' : 'escrita',
      saiu,
      alerta: saiu === 'timeout' ? 'estourou o tempo' : saiu !== '0' ? 'falhou' : undefined,
    })
  }
  return lista
}

async function registros($: EngineInterface, raiz: string): Promise<Registro[]> {
  const r = await $.process.run(
    ['git', '-C', raiz, 'log', '-5', '--format=%h%x09%cd%x09%s', '--date=format:%d/%m %H:%M'],
    { timeoutMs: 10_000 },
  ).catch(() => null)
  if (!r || r.exitCode !== 0) return []
  return r.stdout.trim().split('\n').filter(Boolean).map(l => {
    const [hash = '', quando = '', ...resto] = l.split('\t')
    return { hash, quando, texto: resto.join('\t') }
  })
}

async function atualizar($: EngineInterface) {
  const raiz = await acharRaiz($)
  if (!raiz) return
  const agora = await $.clock.now()
  const estado = await $.fs.read(`${raiz}/ESTADO.md`).catch(() => '')
  const [memoria, execs, regs] = await Promise.all([ram($), execucoes($, raiz, agora), registros($, raiz)])
  const novo: Retrato = {
    raiz,
    lidoEm: agora,
    pendencias: secao(estado, /^Pend/).map(tituloDe),
    suposicoes: secao(estado, /^Suposi/).length,
    ramLivreGb: memoria.livre,
    ramTotalGb: memoria.total,
    execucoes: execs,
    registros: regs,
  }
  await update($, retrato, () => novo)
}

// Avisos de gasto: valem so na sessao aberta no Cerebro, onde o /fechar existe.
let cerebro = false
const avisados = new Set<string>()

// ponytail: conta so os commits do Cerebro; os dos projetos (repositorios proprios) ficam
// de fora ate um projeto pedir revisao por progresso.
// O inicio vem do motor, nao do session.start: uma recarga do mod nao zera a contagem.
async function commitsDaSessao($: EngineInterface, raiz: string) {
  const { startedAt } = await $.session.usage()
  const r = await $.process.run(
    ['git', '-C', raiz, 'rev-list', '--count', `--since=${new Date(startedAt).toISOString()}`, 'HEAD'],
    { timeoutMs: 10_000 },
  ).catch(() => null)
  return r?.exitCode === 0 ? Number(r.stdout.trim()) || 0 : 0
}

// O aviso fica fixo sob o campo de mensagem e, com o campo vazio, ja escreve o comando:
// o dono confere e aperte Enter, como nos pedidos do painel.
async function avisarGasto($: EngineInterface, e: SessionMeasureInput) {
  const raiz = await acharRaiz($)
  const commits = raiz ? await commitsDaSessao($, raiz) : 0
  const cota = e.rateLimits.find(r => r.kind === 'five_hour')?.percentUsed ?? null
  const a = avisoDeGasto(e.context.tokens ?? 0, cota, commits)
  if (!a || avisados.has(a.chave)) return
  avisados.add(a.chave)
  $.ui.status(a.texto)
  $.ui.toast(a.texto, { timeoutMs: 15_000 })
  if (!(await $.prompt.read()).text.trim()) await $.prompt.fill({ text: a.comando })
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    cerebro = ehCerebro(e.cwd)
    await $.command.register({ name: 'cerebro', description: 'Abre o painel do Cérebro' })
    void $.ui.open({ id: PANE, title: TITULO })
    void atualizar($)
    $.clock.every(A_CADA_MS, () => { void atualizar($) })

    await iniciar($, await $.session.id(), e.cwd)
    void publicarVivo($)   // numa recarga, o atomo ainda tem o retrato do modulo antigo
    // So a sessao aberta no Cerebro pega os pedidos que o painel poe na fila.
    if (ehCerebro(e.cwd)) $.clock.every(2_000, () => { void olharFila($) })

    return next(e)
  })

  // Turno do loop principal (subagente tem agentId e nao conta como tarefa).
  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      await comecarTurno($, e.turnId, e.text)
      await publicarVivo($)
    }
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    await registrarFerramenta($, e.tool, e, ran.deny !== undefined || ran.isError === true)
    await publicarVivo($)
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    // Pega o turno antes do next: o turn.start do seguinte pode chegar enquanto ele roda.
    const turno = e.agentId === undefined ? turnoAberto(e.turnId) : null
    const fim = await next(e)
    // A avaliacao pergunta ao git; roda num timer para nao segurar o fim do turno.
    if (turno) $.clock.after(1, () => { void terminarTurno($, turno, e.reason).then(() => publicarVivo($)) })
    return fim
  })

  on('session.measure', async ($, e, next) => {
    if (cerebro) void avisarGasto($, e).catch(() => {})
    return next(e)
  })

  on('command.run', { command: 'cerebro' }, async $ => {
    await $.ui.open({ id: PANE, title: TITULO })
    await atualizar($)

    return { text: 'Painel do Cérebro aberto.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const r = await read($, retrato)
    if (!r) return <Text dimColor>Procurando o CerebroNB…</Text>

    const largura = Math.max(20, (e.props.bodyColumns ?? 40) - 1)
    const corta = (s: string) => (s.length > largura ? s.slice(0, largura - 1) + '…' : s)
    const ramBaixa = r.ramLivreGb !== null && r.ramLivreGb < PISO_RAM_GB
    const supCheia = r.suposicoes > LIMITE_SUPOSICOES
    const v = await read($, vivo)
    const VEREDITO = { satisfatoria: 'satisfatório', polir: 'precisa de polimento', conversa: 'só conversa' }

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="column">
          <Text weight="bold">Agora</Text>
          {v?.estado === 'trabalhando'
            ? <Text color="success">{corta(`trabalhando — ${descreve(v.ultima)}`)}</Text>
            : v?.fim
              ? <Text color={v.fim.veredito === 'polir' ? 'warning' : 'subtle'}>
                  {corta(`último turno: ${VEREDITO[v.fim.veredito]}`)}
                </Text>
              : <Text dimColor>parado</Text>}
        </Box>

        <Box flexDirection="column">
          <Text weight="bold">OK pendente</Text>
          {r.pendencias.length === 0
            ? <Text>nenhum</Text>
            : r.pendencias.map(p => <Text color="warning">{corta('• ' + p)}</Text>)}
          <Text color={supCheia ? 'error' : 'subtle'}>
            {`Suposições ${r.suposicoes} / ${LIMITE_SUPOSICOES}${supCheia ? ' — pare e revise' : ''}`}
          </Text>
        </Box>

        <Box flexDirection="column">
          <Text weight="bold">RAM livre</Text>
          <Text color={ramBaixa ? 'error' : undefined}>
            {r.ramLivreGb === null
              ? 'sem leitura'
              : `${r.ramLivreGb.toLocaleString('pt-BR')} GB de ${r.ramTotalGb?.toLocaleString('pt-BR')} (piso ${PISO_RAM_GB.toLocaleString('pt-BR')} GB)`}
          </Text>
        </Box>

        <Box flexDirection="column">
          <Text weight="bold">Execuções (5 últimas)</Text>
          {r.execucoes.length === 0 && <Text dimColor>nenhuma rodada do braçal ainda</Text>}
          {r.execucoes.map(x => (
            <Text color={x.alerta ? 'error' : undefined} mono>
              {corta(`${x.quando}  ${x.executor}  ${x.modo}  saída ${x.saiu}${x.alerta ? `  ALERTA: ${x.alerta}` : ''}`)}
            </Text>
          ))}
        </Box>

        <Box flexDirection="column">
          <Text weight="bold">Últimos commits</Text>
          {r.registros.length === 0 && <Text dimColor>sem commits, ou a pasta não é repositório git</Text>}
          {r.registros.map(c => <Text>{corta(`${c.quando} ${c.hash} ${c.texto}`)}</Text>)}
        </Box>

        <Text dimColor>{corta(`${r.raiz} · a cada ${A_CADA_MS / 1000} s`)}</Text>
      </Box>
    )
  })
}
