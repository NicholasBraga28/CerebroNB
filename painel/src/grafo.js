import { TIPOS, tipoDe, rotulo } from './dados.js'

const FOCAL = 3.4 // perspectiva, em raios do grafo
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${clamp(a).toFixed(3)})`
}

const CRESCER_MS = 1600        // tempo de uma ligação nova crescer de uma ponta à outra
const VIDA_DO_FOCO_MS = 30000  // a energia sobre uma nota se apaga em 30 s sem nova ação

// anterior: o grafo de antes, para partir das mesmas posições e marcar as ligações novas.
export function montarGrafo(notas, anterior = null) {
  const nos = []
  const porId = new Map()
  const arestas = []
  const vistos = new Set()

  const no = (id, tipo, extra) => {
    const n = { id, tipo, tag: false, resumo: '', liga: [], grau: 0, viz: new Set(), ...extra }
    nos.push(n)
    porId.set(id, n)
    return n
  }
  const ligar = (a, b, tag) => {
    if (!a || !b || a === b) return
    const k = a.id < b.id ? a.id + '\u0001' + b.id : b.id + '\u0001' + a.id
    if (vistos.has(k)) return
    vistos.add(k)
    arestas.push({ a, b, tag, k, nova: !!anterior && !anterior.chaves.has(k) })
    a.grau++; b.grau++
    a.viz.add(b); b.viz.add(a)
  }

  for (const n of notas) {
    no(n.nome, TIPOS[n.tipo] ? n.tipo : 'outro', { titulo: n.titulo || '', resumo: n.resumo || '', liga: n.liga || [] })
  }
  for (const n of [...nos]) for (const alvo of n.liga) ligar(n, porId.get(alvo), false)

  // Nós de tag, como o showTags do graph.json: agrupam cada tipo em volta de um eixo.
  for (const tipo of Object.keys(TIPOS)) {
    if (tipo === 'mapa' || tipo === 'outro') continue
    const membros = nos.filter(n => !n.tag && n.tipo === tipo)
    if (!membros.length) continue
    const t = no('#' + tipo, tipo, { tag: true })
    for (const m of membros) ligar(m, t, true)
  }

  dispor(nos, arestas, anterior?.porId)

  const graus = nos.filter(n => !n.tag).map(n => n.grau).sort((a, b) => b - a)
  return {
    nos,
    arestas,
    porId,
    chaves: vistos,
    // nome em minúsculas -> nó, para achar a nota a partir do caminho de um arquivo
    porNome: new Map(nos.filter(n => !n.tag).map(n => [n.id.toLowerCase(), n])),
    ordem: [...nos],
    grauRotulo: graus[Math.min(9, graus.length - 1)] ?? 99,
    notas: nos.filter(n => !n.tag).length,
    ligacoes: arestas.filter(e => !e.tag).length,
  }
}

// ponytail: repulsão O(n²) em 3D, roda quando o cofre muda. Folgado até ~500
// notas; acima disso, trocar por d3-force-3d ou Barnes-Hut.
// Com `antes` (posições do grafo anterior), parte delas e só acomoda o que mudou:
// uma nota nova não faz o grafo inteiro pular de lugar.
function dispor(nos, arestas, antes) {
  let s = 7
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647 // semente fixa: mesmo formato a cada carga
  const aquecido = antes && nos.some(n => antes.has(n.id))
  for (const n of nos) {
    const velho = aquecido && antes.get(n.id)
    if (velho) {
      n.x = velho.x * 100; n.y = velho.y * 100; n.z = velho.z * 100
    } else {
      // nota nova nasce perto de um vizinho que já existia
      const viz = aquecido && [...n.viz].map(v => antes.get(v.id)).find(Boolean)
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = (viz ? 12 : 100) * Math.cbrt(rnd()), q = Math.sqrt(1 - u * u)
      n.x = (viz ? viz.x * 100 : 0) + r * q * Math.cos(th)
      n.y = (viz ? viz.y * 100 : 0) + r * u
      n.z = (viz ? viz.z * 100 : 0) + r * q * Math.sin(th)
    }
    n.vx = n.vy = n.vz = 0
  }
  const N = nos.length
  const PASSOS = aquecido ? 160 : 450
  for (let it = 0; it < PASSOS; it++) {
    const a = (aquecido ? 0.35 : 1) * (1 - it / PASSOS)
    for (let i = 0; i < N; i++) {
      const p = nos[i]
      for (let j = i + 1; j < N; j++) {
        const q = nos[j]
        let dx = p.x - q.x, dy = p.y - q.y, dz = p.z - q.z
        const d2 = dx * dx + dy * dy + dz * dz + 0.01
        const f = 1600 * a / d2 / Math.sqrt(d2)
        dx *= f; dy *= f; dz *= f
        p.vx += dx; p.vy += dy; p.vz += dz
        q.vx -= dx; q.vy -= dy; q.vz -= dz
      }
    }
    for (const e of arestas) {
      const p = e.a, q = e.b
      let dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.01
      const f = (d - (e.tag ? 34 : 56)) * (e.tag ? 0.06 : 0.035) * a / d
      dx *= f; dy *= f; dz *= f
      p.vx += dx; p.vy += dy; p.vz += dz
      q.vx -= dx; q.vy -= dy; q.vz -= dz
    }
    for (const n of nos) {
      n.vx -= n.x * 0.012 * a; n.vy -= n.y * 0.012 * a; n.vz -= n.z * 0.012 * a
      n.x += n.vx; n.y += n.vy; n.z += n.vz
      n.vx *= 0.55; n.vy *= 0.55; n.vz *= 0.55
    }
  }
  let cx = 0, cy = 0, cz = 0
  for (const n of nos) { cx += n.x; cy += n.y; cz += n.z }
  cx /= N; cy /= N; cz /= N
  let R = 1
  for (const n of nos) {
    n.x -= cx; n.y -= cy; n.z -= cz
    R = Math.max(R, Math.hypot(n.x, n.y, n.z))
  }
  for (const n of nos) { n.x /= R; n.y /= R; n.z /= R }
}

function projetar(G, v) {
  const cy = Math.cos(v.rotY), sy = Math.sin(v.rotY), cx = Math.cos(v.rotX), sx = Math.sin(v.rotX)
  const escala = Math.min(v.W, v.H) * 0.45 * v.zoom
  for (const n of G.nos) {
    const x = n.x * cy - n.z * sy
    let z = n.x * sy + n.z * cy
    const y = n.y * cx - z * sx
    z = n.y * sx + z * cx
    const s = FOCAL / (FOCAL + z)
    n.sx = v.W / 2 + v.desvio + x * s * escala
    n.sy = v.H / 2 + y * s * escala
    n.s = s
    n.pz = z
    n.prof = clamp((s - 0.77) / 0.52) // 0 = fundo, 1 = frente
  }
}

// v: vista (rotação, zoom, tamanho, hover). f: filtros vindos do React.
export function desenhar(ctx, G, v, f) {
  ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0)
  ctx.clearRect(0, 0, v.W, v.H)
  if (!G) return
  projetar(G, v)

  const { W, H } = v
  const raio = Math.min(W, H) * 0.48 * v.zoom
  const cx = W / 2 + v.desvio
  const brilho = ctx.createRadialGradient(cx, H / 2, 0, cx, H / 2, raio * 1.15)
  brilho.addColorStop(0, 'rgba(70, 95, 255, 0.13)')
  brilho.addColorStop(0.55, 'rgba(40, 170, 170, 0.05)')
  brilho.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = brilho
  ctx.fillRect(0, 0, W, H)

  const foco = f.selecionado || v.hover
  const viz = foco ? foco.viz : null
  const termo = f.termo
  const visivel = n => !f.oculto.has(n.tipo)
  const casa = n => !termo || rotulo(n).toLowerCase().includes(termo)
  const vivos = notasVivas(G, f.vivo)   // nó -> quanto da energia ainda resta (0 a 1)

  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  for (const e of G.arestas) {
    if (!visivel(e.a) || !visivel(e.b)) continue
    // Ligação que acabou de nascer no cofre cresce de uma ponta à outra, com uma faísca.
    if (e.nova) {
      e.nasceu ??= v.t
      const p = (v.t - e.nasceu) / CRESCER_MS
      if (p < 1) { crescer(ctx, e, v.calmo ? 1 : p); continue }
      e.nova = false
    }
    const ativa = foco && (e.a === foco || e.b === foco)
    let al = e.tag ? 0.07 : 0.17
    if (foco) al = ativa ? 0.75 : al * 0.22
    if (termo && !(casa(e.a) || casa(e.b))) al *= 0.25
    al *= 0.45 + 0.55 * (e.a.prof + e.b.prof) / 2
    const outra = ativa ? (e.a === foco ? e.b : e.a) : e.a
    ctx.strokeStyle = rgba(tipoDe(ativa && foco.tag ? foco.tipo : outra.tipo).cor, al)
    ctx.lineWidth = ativa ? 1.4 : 0.8
    ctx.beginPath(); ctx.moveTo(e.a.sx, e.a.sy); ctx.lineTo(e.b.sx, e.b.sy); ctx.stroke()
  }

  G.ordem.sort((a, b) => b.pz - a.pz) // fundo primeiro
  const zf = Math.max(0.75, Math.min(1.6, v.zoom))
  for (const n of G.ordem) {
    if (!visivel(n)) { n.r = null; continue }
    const cor = tipoDe(n.tipo).cor
    const realce = n === foco || (viz && viz.has(n))
    const vida = vivos.get(n) ?? 0
    let al = 0.32 + 0.68 * n.prof
    if (foco && !realce) al *= 0.22
    if (termo && !casa(n)) al *= 0.18
    al = Math.max(al, vida)
    const base = n.tag ? 2.6 : n.tipo === 'mapa' ? 6.5 : 2.4 + Math.sqrt(n.grau) * 1.05
    const r = base * n.s * zf * (n === foco ? 1.45 : 1) * (1 + 0.5 * vida)
    n.r = r
    ctx.shadowColor = cor
    ctx.shadowBlur = !foco || realce || vida ? (16 + 24 * vida) * n.s : 0
    ctx.beginPath()
    if (n.tag) {
      ctx.strokeStyle = rgba(cor, al)
      ctx.lineWidth = 1.4
      ctx.arc(n.sx, n.sy, r + 2.5, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      ctx.fillStyle = rgba(cor, al)
      ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.shadowBlur = 0
  energia(ctx, G, v, f.vivo, vivos, visivel)
  ctx.globalCompositeOperation = 'source-over'

  desenharRotulos(ctx, G, v, foco, viz, termo, casa, vivos)
}

// ---------- o Claude trabalhando, como um neurônio ----------

export const CLAUDE = 'Agente - Claude Pro coordenador'
// O braçal (Antigravity) tem cor própria, para não se confundir com o Claude no mesmo grupo.
export const ANTIGRAVITY = 'Agente - Antigravity bracal'
export const COR_BRACAL = '#2DD4BF'

// vivo.focos: [{ id, desde }] — notas que o Claude tocou, e quando. A energia de cada
// uma dura VIDA_DO_FOCO_MS e vai se apagando.
function notasVivas(G, vivo) {
  const m = new Map()
  for (const f of vivo?.focos ?? []) {
    const n = G.porId.get(f.id)
    const vida = 1 - clamp((Date.now() - f.desde) / VIDA_DO_FOCO_MS)
    if (n && vida > 0) m.set(n, Math.max(m.get(n) ?? 0, vida))
  }
  // O Antigravity no braçal fica aceso (e com rótulo) enquanto a rodada durar.
  const ag = vivo?.bracal?.length && G.porId.get(ANTIGRAVITY)
  if (ag) m.set(ag, 1)
  return m
}

const ponto = (a, b, p) => [a.sx + (b.sx - a.sx) * p, a.sy + (b.sy - a.sy) * p]

function crescer(ctx, e, p) {
  const cor = tipoDe(e.a.tipo).cor
  const [x, y] = ponto(e.a, e.b, p)
  ctx.strokeStyle = rgba(cor, 0.85)
  ctx.lineWidth = 1.6
  ctx.beginPath(); ctx.moveTo(e.a.sx, e.a.sy); ctx.lineTo(x, y); ctx.stroke()
  ctx.fillStyle = rgba('#FFFFFF', 0.9 * (1 - p))
  ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill()
}

// Ondas que saem do corpo do neurônio.
function anel(ctx, n, t, cor, forca, calmo) {
  for (const fase of calmo ? [0.35] : [0, 0.5]) {
    const k = calmo ? fase : ((t / 1100) + fase) % 1
    ctx.strokeStyle = rgba(cor, (1 - k) * 0.7 * forca)
    ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.arc(n.sx, n.sy, n.r + 4 + k * 26, 0, Math.PI * 2); ctx.stroke()
  }
}

// Caminho de energia: segmentos com brilho e faíscas correndo do Claude para a nota.
function sinapse(ctx, pontos, cor, forca, t, crescimento, calmo) {
  const segs = []
  for (let i = 0; i < pontos.length - 1; i++) segs.push([pontos[i], pontos[i + 1]])
  const total = segs.length
  segs.forEach(([a, b], i) => {
    // A ligação é construída segmento por segmento enquanto a energia chega.
    const p = clamp(crescimento * total - i)
    if (p <= 0) return
    const [x, y] = ponto(a, b, p)
    // brilho próprio: a ligação de energia tem de se destacar no miolo denso do grafo
    ctx.shadowColor = cor
    ctx.shadowBlur = 12
    ctx.strokeStyle = rgba(cor, 0.8 * forca)
    ctx.lineWidth = 2.6
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(x, y); ctx.stroke()
    ctx.shadowBlur = 0
    if (p < 1) {
      ctx.fillStyle = rgba('#FFFFFF', 0.95 * forca)
      ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill()
      return
    }
    if (calmo) return
    for (let k = 0; k < 3; k++) {
      const q = ((t / 700) + k / 3 + i * 0.17) % 1
      const [px, py] = ponto(a, b, q)
      ctx.fillStyle = rgba('#FFFFFF', 0.95 * forca)
      ctx.beginPath(); ctx.arc(px, py, 2.4, 0, Math.PI * 2); ctx.fill()
    }
  })
}

function energia(ctx, G, v, vivo, vivos, visivel) {
  if (!vivo) return
  const t = v.t
  const claude = G.porId.get(CLAUDE)
  const agente = G.porId.get('#agente')
  const fonte = claude && claude.r != null ? claude : null

  // O Claude trabalhando pulsa no próprio grupo; pensando sem tocar nada, a energia gira em volta dele.
  if (vivo.trabalhando && fonte) {
    anel(ctx, fonte, t, tipoDe('agente').cor, 1, v.calmo)
    if (agente?.r != null) anel(ctx, agente, t + 550, tipoDe('agente').cor, 0.6, v.calmo)
    if (!vivos.size && !v.calmo) {
      for (let k = 0; k < 4; k++) {
        const ang = t / 600 + k * Math.PI / 2
        ctx.fillStyle = rgba(tipoDe('agente').cor, 0.9)
        ctx.beginPath(); ctx.arc(fonte.sx + Math.cos(ang) * (fonte.r + 9), fonte.sy + Math.sin(ang) * (fonte.r + 9), 1.8, 0, Math.PI * 2); ctx.fill()
      }
    }
  }

  // O braçal rodando: o Claude delega ao Antigravity, que acende o projeto da worktree.
  const ag = vivo.bracal?.length ? G.porId.get(ANTIGRAVITY) : null
  if (ag?.r != null && visivel(ag)) {
    anel(ctx, ag, t + 250, COR_BRACAL, 1, v.calmo)
    if (fonte) sinapse(ctx, [fonte, ag], COR_BRACAL, 0.9, t, 1, v.calmo)
    for (const b of vivo.bracal) {
      const alvo = b.alvo ? G.porId.get(b.alvo) : null
      if (!alvo || alvo === ag || alvo.r == null || !visivel(alvo)) continue
      anel(ctx, alvo, t, COR_BRACAL, 0.8, v.calmo)
      sinapse(ctx, [ag, alvo], COR_BRACAL, 0.9, t + 350, 1, v.calmo)
    }
  }

  for (const [alvo, vida] of vivos) {
    if (!visivel(alvo) || alvo.r == null || alvo === ag) continue
    const cor = tipoDe(alvo.tipo).cor
    const eixo = G.porId.get('#' + alvo.tipo)
    // eixo do grupo da nota: é ele que "dispara", como o corpo de um neurônio
    if (eixo?.r != null) anel(ctx, eixo, t + 300, cor, vida, v.calmo)
    anel(ctx, alvo, t, cor, vida * 0.8, v.calmo)
    if (!fonte || alvo === fonte) continue
    const pontos = [fonte, eixo?.r != null && eixo !== fonte ? eixo : null, alvo].filter(Boolean)
    const idade = (1 - vida) * VIDA_DO_FOCO_MS
    sinapse(ctx, pontos, cor, vida, t, v.calmo ? 1 : clamp(idade / 1400), v.calmo)
  }
}

const encurtar = (s, max = 30) => (s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s)

// Rótulos por prioridade — foco, vizinhos, busca, eixos de tag, mapa, hubs —
// e, no empate, o mais perto da câmera. Rótulo que colide com um já posto
// é pulado: no centro denso, sobra só o mais importante.
function desenharRotulos(ctx, G, v, foco, viz, termo, casa, vivos) {
  const candidatos = []
  for (const n of G.ordem) {
    if (n.r == null) continue
    let p = 0
    if (n === foco) p = 5
    else if (vivos.has(n)) p = 4.5   // a nota em que o Claude está mexendo
    else if (viz && viz.has(n)) p = 4
    else if (!foco) {
      if (termo && casa(n)) p = 3
      else if (n.tag) p = 2.2
      else if (n.tipo === 'mapa') p = 2
      else if (n.grau >= G.grauRotulo) p = 1
    }
    if (p) candidatos.push([p + n.prof * 0.6, n])
  }
  candidatos.sort((a, b) => b[0] - a[0])

  ctx.font = '500 11.5px ' + v.fonte
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  const postos = v.reserva ? [v.reserva] : [] // área do cartão de detalhe, quando aberto
  const bate = c => postos.some(b => c[0] < b[2] && c[2] > b[0] && c[1] < b[3] && c[3] > b[1])
  for (const [, n] of candidatos) {
    const txt = encurtar(rotulo(n), n === foco ? 60 : 30)
    const w = ctx.measureText(txt).width
    // à direita do nó; se bater, à esquerda; se bater dos dois lados, some
    let x = n.sx + n.r + 5
    let caixa = [x - 3, n.sy - 8, x + w + 3, n.sy + 8]
    if (bate(caixa)) {
      x = n.sx - n.r - 5 - w
      caixa = [x - 3, n.sy - 8, x + w + 3, n.sy + 8]
      if (bate(caixa) && n !== foco) continue
    }
    postos.push(caixa)

    let al = foco ? (n === foco ? 1 : 0.85) : 0.35 + 0.65 * n.prof
    if (termo && !casa(n) && !foco) al *= 0.3
    ctx.lineWidth = 3.5
    ctx.strokeStyle = 'rgba(5, 6, 11, 0.9)'
    ctx.strokeText(txt, x, n.sy)
    ctx.fillStyle = n.tag ? rgba(tipoDe(n.tipo).cor, al) : `rgba(230, 232, 240, ${al.toFixed(3)})`
    ctx.fillText(txt, x, n.sy)
  }
}

// O nó mais perto da câmera sob o ponteiro.
export function acertar(G, px, py) {
  let melhor = null
  for (const n of G?.nos || []) {
    if (n.r == null) continue
    if (Math.hypot(n.sx - px, n.sy - py) <= Math.max(n.r + 5, 9) && (!melhor || n.pz < melhor.pz)) melhor = n
  }
  return melhor
}

export { clamp }
