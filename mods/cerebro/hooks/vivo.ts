// Atividade ao vivo desta sessao, para o painel: o turno que esta rodando, a ultima
// ferramenta e o arquivo que ela tocou, e a avaliacao quando o turno termina.
// Um arquivo por sessao em painel/vivo/atividade/<sessao>.json; o servidor do painel
// junta todos em /api/atividade. Tambem pega os pedidos da fila do painel.

import type { EngineInterface } from 'claude-code'

import type { Fim, Turno, Vivo } from '../types'
import { avaliar, COMANDO_DE_TESTE } from './avaliar.ts'

export const RAIZ = 'D:/CerebroNB'
const PASTA = `${RAIZ}/painel/vivo`
const MAX_HISTORICO = 8
const MAX_TOCADOS = 40
// Pedido velho não aparece de surpresa: depois disso a fila o ignora.
const VALIDADE_DO_PEDIDO_MS = 10 * 60 * 1000
const MAX_PEDIDO = 12_000
// Sem sinal ha mais que isso, o turno aberto nao volta (o painel ja o mostra "sem sinal").
const TURNO_ORFAO_MS = 10 * 60 * 1000

type Sessao = {
  sessao: string
  cwd: string
  estado: 'trabalhando' | 'parada'
  atualizado: number
  turno: Turno | null
  historico: Turno[]
}

let s: Sessao | null = null
let gravando: Promise<void> | null = null
let deNovo = false
let avisoDaFila = 0

const barra = (p: string) => p.replace(/\\/g, '/')
export const ehCerebro = (cwd: string) => barra(cwd).replace(/\/+$/, '').toLowerCase() === RAIZ.toLowerCase()

// Nada e gravado antes de o iniciar ler o arquivo antigo: senao a primeira gravacao o apaga.
let pronto: Promise<unknown> = Promise.resolve()

const turnoValido = (t: unknown): t is Turno => {
  const x = t as Partial<Turno> | null
  return !!x && typeof x.id === 'string' && typeof x.inicio === 'number' && Array.isArray(x.tocados)
}

// A recarga do mod (plugin update) zera a memoria e dispara o session.start de novo: o que
// havia volta do arquivo da sessao. Turno aberto ha pouco continua, porque a recarga pode ter
// vindo no meio dele, e fica vigiado; aberto ha mais tempo, a sessao caiu com ele e o turno
// fecha como interrompido. Turno que comecou durante a leitura tem preferencia sobre o do arquivo.
// ponytail: o prazo mede silencio de eventos, nao vida do turno; turno vivo e calado ha mais de
// 10 min (build longo) numa recarga fecha como interrompido. Batimento periodico, se acontecer.
export async function iniciar($: EngineInterface, sessao: string, cwd: string) {
  const agora = await $.clock.now()
  s = { sessao, cwd: barra(cwd), estado: 'parada', atualizado: agora, turno: null, historico: [] }
  const leitura = $.fs.read(`${PASTA}/atividade/${sessao}.json`)
    .then(x => JSON.parse(x) as Partial<Sessao> | null).catch(() => null)
  pronto = leitura
  const antes = await leitura
  if (!s || !antes || typeof antes !== 'object') return
  if (Array.isArray(antes.historico)) s.historico = [...s.historico, ...antes.historico].slice(0, MAX_HISTORICO)
  const t = antes.turno
  if (!turnoValido(t)) return
  if (s.turno || agora - (antes.atualizado ?? 0) > TURNO_ORFAO_MS) return interromper($, t)
  s.turno = t
  s.estado = 'trabalhando'
  vigiar($, t)
}

// Turno restaurado fecha pelo turn.complete; se nenhum evento da sessao chegar no prazo,
// ele nao vai voltar (o turn.complete foi para o modulo antigo, ou a sessao caiu).
function vigiar($: EngineInterface, t: Turno) {
  const marca = s?.atualizado
  $.clock.after(TURNO_ORFAO_MS, () => {
    if (s?.turno !== t) return
    if (s.atualizado === marca) interromper($, t)
    else vigiar($, t)
  })
}

// Turnos com o fechamento ja pedido (turn.complete, turno novo ou recarga): fecha uma vez so.
const fechando = new Set<string>()

function interromper($: EngineInterface, t: Turno) {
  if (fechando.has(t.id)) return
  fechando.add(t.id)
  void terminarTurno($, t, 'interrompido')
}

// Grava no maximo uma vez por vez; o que chegar no meio sai na gravacao seguinte.
async function gravar($: EngineInterface) {
  if (!s) return
  if (gravando) { deNovo = true; return gravando }
  gravando = (async () => {
    await pronto
    do {
      deNovo = false
      s.atualizado = await $.clock.now()
      await $.fs.write(`${PASTA}/atividade/${s.sessao}.json`, JSON.stringify(s)).catch(() => {})
    } while (deNovo)
  })().finally(() => { gravando = null })
  return gravando
}

export function retratoVivo(): Vivo | null {
  if (!s) return null
  const ultimo = s.turno ?? s.historico[0] ?? null
  return { estado: s.estado, desde: ultimo?.inicio ?? null, ultima: ultimo?.ultima ?? null, fim: ultimo?.fim ?? null }
}

// O texto do turno traz os avisos do harness antes do pedido; o painel quer so o pedido.
// Turno aberto pela entrega de um subagente nao tem pedido: o texto e o relatorio dele.
const semAvisos = (texto: string) => {
  const limpo = texto.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').trim()
  return limpo.startsWith('<agent-message') ? 'Relatório de um subagente desta sessão' : limpo
}

export async function comecarTurno($: EngineInterface, turnId: string, texto: string) {
  if (!s) return
  // Um turno ainda aberto aqui nao viu o proprio fim (recarga ou sessao que caiu).
  if (s.turno && s.turno.id !== turnId) interromper($, s.turno)
  s.turno = {
    id: turnId, inicio: await $.clock.now(), pedido: semAvisos(texto).slice(0, 400),
    acoes: 0, erros: 0, ultimoErro: false, testes: null, tocados: [], lidos: [], ultima: null,
  }
  s.estado = 'trabalhando'
  await gravar($)
}

// e: a entrada do tool.call (os campos variam por ferramenta); isError: o resultado.
export async function registrarFerramenta($: EngineInterface, ferramenta: string, e: unknown, isError: boolean) {
  const t = s?.turno
  if (!s || !t) return
  const campo = (k: string) => {
    const v = (e as Record<string, unknown>)[k]
    return typeof v === 'string' ? v : undefined
  }
  const arquivo = campo('file_path') ?? campo('notebook_path')
  const comando = campo('command')
  const alvo = arquivo ? barra(arquivo) : (comando ?? campo('pattern') ?? campo('url') ?? '').slice(0, 120)

  t.acoes++
  if (isError) t.erros++
  t.ultimoErro = isError
  t.ultima = { ferramenta, alvo, quando: await $.clock.now() }
  if (arquivo && /^(Edit|Write|NotebookEdit|MultiEdit)$/.test(ferramenta)) {
    const p = barra(arquivo)
    t.tocados = [p, ...t.tocados.filter(x => x !== p)].slice(0, MAX_TOCADOS)
  } else if (arquivo && ferramenta === 'Read') {
    const p = barra(arquivo)
    t.lidos = [p, ...t.lidos.filter(x => x !== p)].slice(0, 8)
  }
  if (comando && COMANDO_DE_TESTE.test(comando)) t.testes = !isError
  await gravar($)
}

async function git($: EngineInterface, args: string[]) {
  const r = await $.process.run(['git', ...args], { timeoutMs: 8_000 }).catch(() => null)
  return r && r.exitCode === 0 ? r.stdout : null
}

// Pergunta ao git pela pasta de cada arquivo (funciona atraves de juncao). O repositorio da
// pasta da sessao entra sempre: um turno que so commita pelo Bash nao toca arquivo nenhum.
// ponytail: commit de outra sessao no mesmo repo, no mesmo intervalo, conta aqui tambem.
async function sinaisDoGit($: EngineInterface, cwd: string, tocados: string[], inicio: number) {
  const sujos: string[] = []
  const repos = new Map<string, string>()   // toplevel -> uma pasta de dentro dele
  const topoDaSessao = (await git($, ['-C', cwd, 'rev-parse', '--show-toplevel']))?.trim()
  if (topoDaSessao) repos.set(topoDaSessao, cwd)
  for (const p of tocados.slice(0, 20)) {
    const pasta = p.slice(0, p.lastIndexOf('/')) || '.'
    const topo = (await git($, ['-C', pasta, 'rev-parse', '--show-toplevel']))?.trim()
    if (!topo) continue   // fora de repositorio (memoria, scratchpad): nao conta
    if (!repos.has(topo)) repos.set(topo, pasta)
    const st = await git($, ['-C', pasta, 'status', '--porcelain', '--', p.slice(p.lastIndexOf('/') + 1)])
    if (st && st.trim()) sujos.push(p)
  }
  const desde = new Date(inicio).toISOString()
  let commits = 0
  for (const pasta of repos.values()) {
    const lg = await git($, ['-C', pasta, 'log', `--since=${desde}`, '--format=%h'])
    commits += (lg ?? '').split('\n').filter(Boolean).length
  }
  return { sujos, commits }
}

// O turno que acabou de terminar, pego na hora do turn.complete: o seguinte pode comecar
// antes de a avaliacao rodar, e entao `s.turno` ja e outro.
export function turnoAberto(turnId: string) {
  const t = s?.turno?.id === turnId ? s.turno : null
  if (!t || fechando.has(t.id)) return null
  fechando.add(t.id)
  return t
}

// Fecha o turno t; se o seguinte ja comecou, ele nao e tocado.
export async function terminarTurno($: EngineInterface, t: Turno, motivo: string) {
  try {
    if (!s) return
    const { sujos, commits } = await sinaisDoGit($, s.cwd, t.tocados, t.inicio)
    const { veredito, razoes } = avaliar({
      motivo, tocados: t.tocados.length, commits, sujos, testes: t.testes, ultimoErro: t.ultimoErro, erros: t.erros,
    })
    const fim: Fim = { quando: await $.clock.now(), motivo, veredito, razoes, commits, sujos }
    t.fim = fim
    s.historico = [t, ...s.historico].slice(0, MAX_HISTORICO)
    if (s.turno === t) {
      s.turno = null
      s.estado = 'parada'
    }
  } finally {
    fechando.delete(t.id)
  }
  await gravar($)
}

// Pedido que o painel pos na fila: vai para o campo de mensagem, nunca e enviado sozinho.
// So funciona com a sessao aberta na tela: sem a caixa montada, o fill nao preenche e o
// pedido espera na fila ate uma sessao aparecer (ou expirar).
export async function olharFila($: EngineInterface) {
  if (!s) return
  const ler = (n: string) => $.fs.read(`${PASTA}/fila/${n}`).then(x => JSON.parse(x)).catch(() => null)
  const pedido = await ler('pedido.json')
  if (typeof pedido?.ts !== 'number' || typeof pedido.texto !== 'string' || pedido.texto.length > MAX_PEDIDO) return
  // Vale nos dois sentidos: um ts no futuro tambem nao e pedido de agora.
  if (Math.abs((await $.clock.now()) - pedido.ts) > VALIDADE_DO_PEDIDO_MS) return
  const consumido = await ler('consumido.json')
  if (consumido?.ts === pedido.ts) return

  const caixa = await $.prompt.read()
  if (caixa.text.trim()) {
    if (avisoDaFila !== pedido.ts) {
      avisoDaFila = pedido.ts
      $.ui.toast('Pedido do painel esperando: esvazie o campo de mensagem para ele entrar.')
    }
    return
  }
  const feito = await $.prompt.fill({ text: pedido.texto })
  if (!feito.isFilled) return
  await $.fs.write(`${PASTA}/fila/consumido.json`, JSON.stringify({ ts: pedido.ts, sessao: s.sessao, quando: await $.clock.now() }))
  $.ui.toast('Pedido do painel no campo de mensagem: confira e aperte Enter.')
}
