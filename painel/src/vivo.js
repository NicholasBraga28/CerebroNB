// O Claude ao vivo: o que cada sessão está fazendo (gravado pelo mod `cerebro`),
// que nota do cofre isso toca, e as raias de tarefas montadas com isso.

import { useCallback, useEffect, useRef, useState } from 'react'
import { CLAUDE } from './grafo.js'

const RAIZ = 'd:/cerebronb/'
const MEMORIA = 'c:/users/nicho/.claude/projects/d--cerebronb/memory/'
const VIDA_DO_FOCO_MS = 30000

export function useAtividade(intervalo = 1500) {
  const [atividade, setAtividade] = useState(null)
  const buscar = useCallback(() =>
    fetch('/api/atividade', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(a => a && setAtividade(a))
      .catch(() => {}), [])

  useEffect(() => {
    buscar()
    const id = setInterval(buscar, intervalo)
    return () => clearInterval(id)
  }, [buscar, intervalo])

  return [atividade, buscar]
}

// Relógio que só anda enquanto há algo ao vivo (para "há 2 min" atualizar sozinho).
export function useAgora(ativo) {
  const [agora, setAgora] = useState(Date.now())
  useEffect(() => {
    if (!ativo) return
    const id = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [ativo])
  return agora
}

// Arquivo que o Claude mexeu -> nota do cofre que representa aquilo no grafo.
export function notaDoCaminho(caminho, G, pastas) {
  if (!caminho || !G) return null
  const p = caminho.replace(/\\/g, '/').toLowerCase()
  if (p.startsWith(MEMORIA)) return G.porId.has(CLAUDE) ? CLAUDE : null   // o Claude aprendendo
  if (!p.startsWith(RAIZ)) return null
  const rel = p.slice(RAIZ.length)
  if (rel.startsWith('cofre/') && rel.endsWith('.md')) return G.porNome.get(rel.slice(6, -3))?.id ?? null
  if (rel.startsWith('projetos/')) {
    const resto = rel.slice(9)
    const melhor = pastas
      .filter(([pasta]) => resto === pasta || resto.startsWith(pasta + '/'))
      .sort((a, b) => b[0].length - a[0].length)[0]
    return melhor?.[1] ?? null
  }
  return G.porId.has('Projeto - CerebroNB') ? 'Projeto - CerebroNB' : null
}

// Junta as ações das sessões em focos { id, desde }. Guarda entre leituras, porque
// cada leitura só vê a última ação; um foco se apaga em 30 s sem nova ação.
export function useFocos(atividade, G, pastas) {
  const memoria = useRef(new Map())
  const editados = useRef(new Map())   // sessão -> último arquivo editado já aceso
  const [focos, setFocos] = useState([])

  useEffect(() => {
    if (!G || !atividade) return
    const m = memoria.current
    const marca = (caminho, quando) => {
      const id = notaDoCaminho(caminho, G, pastas)
      if (id && quando > (m.get(id) ?? 0)) m.set(id, quando)
    }
    for (const s of atividade.sessoes) {
      const t = s.estado === 'trabalhando' ? s.turno : null
      if (!t?.ultima) continue
      marca(t.ultima.alvo, t.ultima.quando)
      // arquivo editado entre duas leituras também acende, uma vez só
      const editado = t.tocados?.[0]
      if (editado && editados.current.get(s.sessao) !== editado) {
        editados.current.set(s.sessao, editado)
        if (editado !== t.ultima.alvo) marca(editado, t.ultima.quando - 1)
      }
    }
    const limite = Date.now() - VIDA_DO_FOCO_MS
    for (const [id, quando] of m) if (quando < limite) m.delete(id)
    setFocos([...m].map(([id, desde]) => ({ id, desde })))
  }, [atividade, G, pastas])

  return focos
}

// As três raias. Pendentes: o ESTADO.md (com a nota que explica cada item) e o último
// turno de cada sessão que o Cérebro achou que precisa de polimento. Em execução: o que
// está rodando agora. Concluídas: turnos satisfatórios recentes e o que já foi validado.
export function montarRaias(dados, atividade) {
  const r = { pendente: [], execucao: [], concluida: [] }
  const avaliacoes = atividade?.avaliacoes ?? {}
  const turnos = []

  for (const s of atividade?.sessoes ?? []) {
    if ((s.estado === 'trabalhando' || s.estado === 'sem-sinal') && s.turno) {
      r.execucao.push({ tipo: s.estado === 'trabalhando' ? 'vivo' : 'sem-sinal', id: 'vivo:' + s.sessao, sessao: s, turno: s.turno })
    }
    const ultimo = (s.historico ?? []).find(t => t.fim && t.fim.veredito !== 'conversa')
    for (const t of s.historico ?? []) {
      if (!t.fim || t.fim.veredito === 'conversa') continue
      const dono = avaliacoes[t.id]?.dono ?? null
      const efetivo = dono ?? t.fim.veredito
      // Pede polimento só o turno mais recente da sessão; um turno depois dele já é a resposta.
      // O voto do dono não: ele disse "precisa polir", fica pendente enquanto o turno estiver no
      // painel (os 8 últimos da sessão, até um dia parada). O voto em si fica no avaliacoes.jsonl.
      if (efetivo === 'polir' && t !== ultimo && dono !== 'polir') continue
      turnos.push({ tipo: 'turno', id: 'turno:' + t.id, sessao: s, turno: t, dono, efetivo })
    }
  }
  turnos.sort((a, b) => b.turno.fim.quando - a.turno.fim.quando)
  for (const x of turnos) {
    if (x.efetivo === 'polir') r.pendente.push(x)
    else if (r.concluida.length < 8) r.concluida.push(x)
  }

  // O braçal ao vivo vem da /api/atividade (inicio.json); a versão do dados.json, que só
  // atualiza a cada 15 s e não tem relógio, fica de reserva para servidor antigo.
  for (const b of atividade?.bracal ?? []) r.execucao.push({ tipo: 'bracal-vivo', id: 'bracal:' + b.pasta, ...b })
  for (const t of dados?.tarefas ?? []) {
    if (t.estado === 'execucao' && t.origem === 'bracal' && atividade?.bracal) continue
    if (t.estado === 'execucao') r.execucao.push({ tipo: 'bracal', ...t })
    else if (t.estado === 'pendente') r.pendente.push({ tipo: 'estado', ...t })
    else r.concluida.push({ tipo: 'estado', ...t })
  }
  return r
}

export function duracao(ms) {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, '0')} s`
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`
}

// Pede ao servidor para pôr o pedido na fila e acompanha até uma sessão pegá-lo: depressa no
// começo, devagar depois, até os 10 min em que o mod ainda aceita o pedido.
const VALIDADE_DO_PEDIDO_MS = 10 * 60 * 1000

export async function pedir(id, modo, aoMudar) {
  aoMudar({ estado: 'enviando' })
  const r = await fetch('/api/pedido', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, modo }),
  }).catch(() => null)
  const corpo = r ? await r.json().catch(() => ({})) : {}
  if (!r?.ok) return aoMudar({ estado: 'erro', mensagem: corpo.erro ?? 'o servidor do painel não respondeu' })
  aoMudar({ estado: 'na-fila', texto: corpo.texto })
  const limite = Date.now() + VALIDADE_DO_PEDIDO_MS
  for (let i = 0; Date.now() < limite; i++) {
    await new Promise(fim => setTimeout(fim, i < 12 ? 1000 : 5000))
    const s = await fetch('/api/pedido', { cache: 'no-store' }).then(x => x.json()).catch(() => null)
    if (s?.ts && s.ts !== corpo.ts) return   // outro pedido tomou o lugar deste
    if (s?.ts === corpo.ts && s.consumido) return aoMudar({ estado: 'no-campo', texto: corpo.texto })
    if (i === 11) aoMudar({ estado: 'sem-sessao', texto: corpo.texto })
  }
}

export async function avaliar(turno, veredito) {
  await fetch('/api/avaliacao', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ turnId: turno.id, veredito, automatico: turno.fim.veredito, pedido: turno.pedido }),
  }).catch(() => {})
}
