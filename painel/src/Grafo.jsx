import { useEffect, useLayoutEffect, useRef } from 'react'
import { acertar, clamp, desenhar } from './grafo.js'

// Canvas imperativo dentro do React: o laço de quadros lê as props mais
// recentes por um ref, então mudar filtro ou seleção não reinicia o laço.
export default function Grafo({ G, oculto, termo, selecionado, onSelecionar, girando, vivo }) {
  const cv = useRef(null)
  const atual = useRef(null)
  const vista = useRef({
    rotY: 0.6, rotX: -0.18, zoom: 1, desvio: 0,
    hover: null, arrastando: false, retomarEm: 0,
    W: 0, H: 0, dpr: 1, fonte: 'sans-serif', t: 0,
    calmo: matchMedia('(prefers-reduced-motion: reduce)').matches,
  })

  useLayoutEffect(() => {
    atual.current = { G, oculto, termo, selecionado, onSelecionar, girando, vivo }
  })

  useEffect(() => { vista.current.hover = null }, [G])

  useEffect(() => {
    const el = cv.current
    const ctx = el.getContext('2d')
    const v = vista.current
    v.fonte = getComputedStyle(el).fontFamily

    const medir = () => {
      const b = el.getBoundingClientRect()
      v.dpr = Math.min(2, window.devicePixelRatio || 1)
      v.W = b.width
      v.H = b.height
      el.width = Math.round(v.W * v.dpr)
      el.height = Math.round(v.H * v.dpr)
    }
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    medir()

    let raf = 0
    let ult = 0
    const quadro = t => {
      const dt = Math.min(50, t - (ult || t))
      ult = t
      v.t = t
      const p = atual.current
      if (p.girando && !v.arrastando && t > v.retomarEm) v.rotY += dt * 0.00011
      // Com nota selecionada, o grafo anda para a esquerda e deixa o cartão livre.
      const largo = p.selecionado && v.W > 760
      const alvo = largo ? -Math.min(190, v.W * 0.18) : 0
      v.desvio += (alvo - v.desvio) * Math.min(1, dt * 0.008)
      // .detalhe: right 14px, largura até 340px. Rótulo não entra embaixo dele.
      v.reserva = largo ? [v.W - 362, 0, v.W, v.H] : null
      desenhar(ctx, p.G, v, p)
      raf = requestAnimationFrame(quadro)
    }
    raf = requestAnimationFrame(quadro)

    let moveu = 0, px0 = 0, py0 = 0
    const pos = e => {
      const b = el.getBoundingClientRect()
      return [e.clientX - b.left, e.clientY - b.top]
    }
    const descer = e => {
      v.arrastando = true
      moveu = 0
      px0 = e.clientX
      py0 = e.clientY
      el.setPointerCapture(e.pointerId)
      el.style.cursor = 'grabbing'
    }
    const mover = e => {
      if (v.arrastando) {
        const dx = e.clientX - px0, dy = e.clientY - py0
        moveu += Math.abs(dx) + Math.abs(dy)
        v.rotY += dx * 0.006
        v.rotX = clamp(v.rotX + dy * 0.006, -1.35, 1.35)
        px0 = e.clientX
        py0 = e.clientY
        return
      }
      const n = acertar(atual.current.G, ...pos(e))
      if (n !== v.hover) {
        v.hover = n
        el.style.cursor = n ? 'pointer' : 'grab'
      }
    }
    const subir = e => {
      v.arrastando = false
      v.retomarEm = performance.now() + 2500
      if (moveu < 5) atual.current.onSelecionar(acertar(atual.current.G, ...pos(e)))
      el.style.cursor = v.hover ? 'pointer' : 'grab'
    }
    const sair = () => { if (!v.arrastando) v.hover = null }
    const rolar = e => {
      e.preventDefault()
      v.zoom = clamp(v.zoom * Math.exp(-e.deltaY * 0.0012), 0.5, 3.2)
    }

    el.addEventListener('pointerdown', descer)
    el.addEventListener('pointermove', mover)
    el.addEventListener('pointerup', subir)
    el.addEventListener('pointerleave', sair)
    el.addEventListener('wheel', rolar, { passive: false })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      el.removeEventListener('pointerdown', descer)
      el.removeEventListener('pointermove', mover)
      el.removeEventListener('pointerup', subir)
      el.removeEventListener('pointerleave', sair)
      el.removeEventListener('wheel', rolar)
    }
  }, [])

  return (
    <canvas
      ref={cv}
      className="grafo"
      role="img"
      aria-label="Grafo das notas do cofre: cada ponto é uma nota, colorida pelo tipo, e cada linha é uma ligação entre notas."
    />
  )
}
