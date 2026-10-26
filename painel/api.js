// Rotas do painel que nao sao arquivo estatico:
//
//   GET  /api/atividade   o que cada sessao do Claude esta fazendo (o mod `cerebro` grava
//                         um arquivo por sessao em painel/vivo/atividade/)
//   POST /api/pedido      { id, modo } -> monta o pedido a partir das notas e poe na fila;
//                         o mod pega e preenche o campo de mensagem do Claude
//   GET  /api/pedido      se a fila ja foi pega por alguma sessao
//   POST /api/avaliacao   { turnId, veredito } -> o dono concorda ou nao com o Cerebro
//
// Seguranca: a pagina so diz QUAL tarefa e QUAL modo; o texto sai das notas locais.
// E o pedido so entra no campo de mensagem — quem aperta Enter e o dono.

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const AQUI = path.dirname(fileURLToPath(import.meta.url))
const RAIZ = path.resolve(AQUI, '..')
const ATIVIDADE = path.join(AQUI, 'vivo', 'atividade')
const FILA = path.join(AQUI, 'vivo', 'fila')
const AVALIACOES = path.join(RAIZ, 'aprendizado', 'avaliacoes.jsonl')
const DADOS = path.join(AQUI, 'public', 'dados.json')
const EXECUCOES = path.join(RAIZ, 'execucoes')
const ORIGENS = new Set(['http://127.0.0.1:8765', 'http://localhost:8765'])
const SEM_SINAL_MS = 10 * 60 * 1000
const UM_DIA_MS = 24 * 60 * 60 * 1000

const lerJson = async p => JSON.parse((await fs.readFile(p, 'utf8')).replace(/^\uFEFF/, ''))
const semLigacoes = s => String(s ?? '').replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1')
const semMd = s => semLigacoes(s).replace(/\*\*(.+?)\*\*/g, '$1').trim()
const corta = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s)

function responde(res, status, corpo) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(corpo))
}

// So aceita escrita vinda da propria pagina do painel.
function daPropriaPagina(req) {
  if (!ORIGENS.has(req.headers.origin ?? '')) return false
  const site = req.headers['sec-fetch-site']
  if (site && site !== 'same-origin') return false
  return (req.headers['content-type'] ?? '').startsWith('application/json')
}

async function corpoJson(req, limite = 8 * 1024) {
  let texto = ''
  for await (const pedaco of req) {
    texto += pedaco
    if (texto.length > limite) throw new Error('corpo grande demais')
  }
  return JSON.parse(texto || '{}')
}

async function lerSessoes() {
  let nomes = []
  try { nomes = (await fs.readdir(ATIVIDADE)).filter(n => n.endsWith('.json')) } catch { return [] }
  const agora = Date.now()
  const sessoes = []
  for (const n of nomes) {
    try {
      const s = await lerJson(path.join(ATIVIDADE, n))
      // Sessao parada ha mais de um dia sai do painel (o arquivo fica, so nao e lido).
      if (agora - (s.atualizado ?? 0) > UM_DIA_MS) continue
      // O processo pode ter sido encerrado no meio de um turno: sem sinal ha 10 min, nao esta trabalhando.
      if (s.estado === 'trabalhando' && agora - (s.atualizado ?? 0) > SEM_SINAL_MS) s.estado = 'sem-sinal'
      sessoes.push(s)
    } catch { /* arquivo sendo regravado: entra na proxima leitura */ }
  }
  return sessoes.sort((a, b) => (b.atualizado ?? 0) - (a.atualizado ?? 0))
}

// Rodadas do braçal em andamento: o bracal.ps1 grava inicio.json ao começar e meta.json ao
// terminar. Sem meta.json e dentro do prazo (timeout da rodada mais 5 min), está rodando.
async function lerBracal() {
  let nomes = []
  try { nomes = await fs.readdir(EXECUCOES) } catch { return [] }
  const agora = Date.now()
  const rodando = []
  for (const n of nomes) {
    const pasta = path.join(EXECUCOES, n)
    try {
      const i = await lerJson(path.join(pasta, 'inicio.json'))
      if (agora - i.inicio > ((i.timeoutMin ?? 20) + 5) * 60 * 1000) continue
      if (await fs.access(path.join(pasta, 'meta.json')).then(() => true, () => false)) continue
      rodando.push({ pasta: n, executor: i.executor, modelo: i.modelo, titulo: i.titulo, worktree: i.worktree, inicio: i.inicio })
    } catch { /* rodada antiga, sem inicio.json, ou arquivo sendo gravado */ }
  }
  return rodando
}

async function lerAvaliacoes() {
  let linhas = []
  try { linhas = (await fs.readFile(AVALIACOES, 'utf8')).split('\n').filter(Boolean) } catch { return {} }
  const ultima = {}
  for (const l of linhas) {
    try { const a = JSON.parse(l); ultima[a.turnId] = a } catch { /* linha quebrada: ignora */ }
  }
  return ultima
}

// ---------- montagem do pedido ----------

const CABECALHO = 'Ferramenta alvo: Claude Code, nesta sessão do CerebroNB (D:\\CerebroNB), seguindo o CLAUDE.md do Cérebro.'

function pedidoDaPendencia(tarefa, nota, modo) {
  const s = nota?.secoes ?? {}
  const titulo = semMd(tarefa.texto).split(' — ')[0]
  const ref = nota ? `cofre/${nota.nome}.md` : 'ESTADO.md'
  if (modo === 'manual') {
    return [
      `Resolvi manualmente a pendência "${titulo}". Confira se ela está resolvida de verdade:`,
      semLigacoes(s.conferir || '(a nota não diz como conferir — confira pelo que a pendência pede)'),
      `Se estiver, tire o item do ESTADO.md, atualize ${ref} e registre o que mudou. Se não estiver, diga o que faltou.`,
    ].join('\n\n')
  }
  return [
    `/prompt-master ${CABECALHO} Escreva o prompt para resolver a pendência abaixo e, depois de mostrá-lo, execute-o aqui mesmo.`,
    `Pendência: ${titulo}`,
    `O que falta:\n${semLigacoes(s.falta || tarefa.texto)}`,
    s.porque && `Por que o Cérebro precisa:\n${semLigacoes(s.porque)}`,
    s.conferir && `Como conferir que resolveu:\n${semLigacoes(s.conferir)}`,
    `Referência: ${ref}`,
  ].filter(Boolean).join('\n\n')
}

function pedidoDoTurno(turno, modo) {
  const pedido = corta(turno.pedido || '(turno sem texto)', 400)
  const razoes = (turno.fim?.razoes ?? []).map(r => `- ${r}`).join('\n')
  const tocados = (turno.tocados ?? []).slice(0, 15).map(t => `- ${t}`).join('\n') || '- nenhum'
  if (modo === 'manual') {
    return `Dei o acabamento à mão no trabalho "${corta(pedido, 160)}". Confira o que o Cérebro tinha apontado:\n${razoes}\n\nSe estiver resolvido, diga; se não, diga o que faltou.`
  }
  return [
    `/prompt-master ${CABECALHO} Escreva o prompt para dar acabamento ao trabalho abaixo e, depois de mostrá-lo, execute-o aqui mesmo.`,
    `Pedido original: ${pedido}`,
    `O que o Cérebro achou ao fim do turno:\n${razoes}`,
    `Arquivos que o turno mexeu:\n${tocados}`,
  ].join('\n\n')
}

async function montarPedido(id, modo) {
  if (id.startsWith('turno:')) {
    const turnId = id.slice(6)
    for (const s of await lerSessoes()) {
      const t = [s.turno, ...(s.historico ?? [])].find(x => x?.id === turnId)
      if (t) return { titulo: corta(t.pedido || 'turno', 80), texto: pedidoDoTurno(t, modo) }
    }
    return null
  }
  const dados = await lerJson(DADOS)
  const tarefa = dados.tarefas.find(t => t.estado === 'pendente' && t.id === id)
  if (!tarefa) return null
  const nota = dados.notas.find(n => n.nome === tarefa.nota)
  return { titulo: semMd(tarefa.texto).split(' — ')[0], texto: pedidoDaPendencia(tarefa, nota, modo) }
}

// ---------- rotas ----------

export function apiDoCerebro() {
  return {
    name: 'api-do-cerebro',
    configureServer(server) {
      server.middlewares.use('/api/atividade', async (req, res) => {
        const [sessoes, avaliacoes, bracal] = await Promise.all([lerSessoes(), lerAvaliacoes(), lerBracal()])
        const lista = Object.values(avaliacoes)
        const placar = { total: lista.length, acertos: lista.filter(a => a.dono === a.automatico).length }
        responde(res, 200, { agora: Date.now(), sessoes, avaliacoes, placar, bracal })
      })

      server.middlewares.use('/api/pedido', async (req, res) => {
        if (req.method === 'GET') {
          const [p, c] = await Promise.all([lerJson(path.join(FILA, 'pedido.json')).catch(() => null),
            lerJson(path.join(FILA, 'consumido.json')).catch(() => null)])
          return responde(res, 200, { ts: p?.ts ?? null, consumido: !!p && c?.ts === p.ts, sessao: c?.sessao ?? null })
        }
        if (req.method !== 'POST' || !daPropriaPagina(req)) return responde(res, 403, { erro: 'só a página do painel pode pedir' })
        try {
          const { id, modo } = await corpoJson(req)
          if (typeof id !== 'string' || !['manual', 'prompt-master'].includes(modo)) return responde(res, 400, { erro: 'pedido inválido' })
          const pedido = await montarPedido(id, modo)
          if (!pedido) return responde(res, 404, { erro: 'tarefa não encontrada' })
          const ts = Date.now()
          await fs.mkdir(FILA, { recursive: true })
          await fs.writeFile(path.join(FILA, 'pedido.json'), JSON.stringify({ ts, id, modo, ...pedido }), 'utf8')
          responde(res, 200, { ok: true, ts, texto: pedido.texto })
        } catch (e) {
          responde(res, 400, { erro: String(e.message ?? e) })
        }
      })

      server.middlewares.use('/api/avaliacao', async (req, res) => {
        if (req.method !== 'POST' || !daPropriaPagina(req)) return responde(res, 403, { erro: 'só a página do painel pode avaliar' })
        try {
          const { turnId, veredito, automatico, pedido } = await corpoJson(req)
          const valido = v => v === 'satisfatoria' || v === 'polir'
          if (typeof turnId !== 'string' || !valido(veredito) || !valido(automatico)) return responde(res, 400, { erro: 'avaliação inválida' })
          await fs.mkdir(path.dirname(AVALIACOES), { recursive: true })
          const linha = { quando: new Date().toISOString(), turnId, dono: veredito, automatico, pedido: corta(String(pedido ?? ''), 200) }
          await fs.appendFile(AVALIACOES, JSON.stringify(linha) + '\n', 'utf8')
          responde(res, 200, { ok: true })
        } catch (e) {
          responde(res, 400, { erro: String(e.message ?? e) })
        }
      })
    },
  }
}
