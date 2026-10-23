import { TIPOS, tipoDe, rotulo } from './dados.js'

const FOCAL = 3.4 // perspectiva, em raios do grafo
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${clamp(a).toFixed(3)})`
}

export function montarGrafo(notas) {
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
    arestas.push({ a, b, tag })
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

  dispor(nos, arestas)

  const graus = nos.filter(n => !n.tag).map(n => n.grau).sort((a, b) => b - a)
  return {
    nos,
    arestas,
    porId,
    ordem: [...nos],
    grauRotulo: graus[Math.min(9, graus.length - 1)] ?? 99,
    notas: nos.filter(n => !n.tag).length,
    ligacoes: arestas.filter(e => !e.tag).length,
  }
}

// ponytail: repulsão O(n²) em 3D, roda uma vez quando o cofre muda. Folgado até
// ~500 notas; acima disso, trocar por d3-force-3d ou Barnes-Hut.
function dispor(nos, arestas) {
  let s = 7
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647 // semente fixa: mesmo formato a cada carga
  for (const n of nos) {
    const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = 100 * Math.cbrt(rnd()), q = Math.sqrt(1 - u * u)
    n.x = r * q * Math.cos(th); n.y = r * u; n.z = r * q * Math.sin(th)
    n.vx = n.vy = n.vz = 0
  }
  const N = nos.length
  const PASSOS = 450
  for (let it = 0; it < PASSOS; it++) {
    const a = 1 - it / PASSOS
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

  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  for (const e of G.arestas) {
    if (!visivel(e.a) || !visivel(e.b)) continue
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
    let al = 0.32 + 0.68 * n.prof
    if (foco && !realce) al *= 0.22
    if (termo && !casa(n)) al *= 0.18
    const base = n.tag ? 2.6 : n.tipo === 'mapa' ? 6.5 : 2.4 + Math.sqrt(n.grau) * 1.05
    const r = base * n.s * zf * (n === foco ? 1.45 : 1)
    n.r = r
    ctx.shadowColor = cor
    ctx.shadowBlur = !foco || realce ? 16 * n.s : 0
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
  ctx.globalCompositeOperation = 'source-over'

  desenharRotulos(ctx, G, v, foco, viz, termo, casa)
}

const encurtar = (s, max = 30) => (s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s)

// Rótulos por prioridade — foco, vizinhos, busca, eixos de tag, mapa, hubs —
// e, no empate, o mais perto da câmera. Rótulo que colide com um já posto
// é pulado: no centro denso, sobra só o mais importante.
function desenharRotulos(ctx, G, v, foco, viz, termo, casa) {
  const candidatos = []
  for (const n of G.ordem) {
    if (n.r == null) continue
    let p = 0
    if (n === foco) p = 5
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
