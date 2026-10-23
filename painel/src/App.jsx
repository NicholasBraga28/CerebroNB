import { useEffect, useMemo, useState } from 'react'
import Grafo from './Grafo.jsx'
import { montarGrafo } from './grafo.js'
import {
  LIMITE_SUPOSICOES, ORIGEM, RAIAS, TIPOS,
  partir, quando, rotulo, semMd, tipoDe,
} from './dados.js'

// O painel.ps1 gera /dados.json; o vite.config.js regenera a cada pedido.
function useDados(intervalo = 15000) {
  const [dados, setDados] = useState(null)
  const [falhou, setFalhou] = useState(false)

  useEffect(() => {
    let vivo = true
    const buscar = () =>
      fetch('/dados.json', { cache: 'no-store' })
        .then(r => {
          if (!r.ok) throw new Error(String(r.status))
          return r.json()
        })
        .then(d => {
          if (!vivo) return
          setDados(a => (a?.geradoEm === d.geradoEm ? a : d))
          setFalhou(false)
        })
        .catch(() => vivo && setFalhou(true))
    buscar()
    const id = setInterval(buscar, intervalo)
    return () => { vivo = false; clearInterval(id) }
  }, [intervalo])

  return [dados, falhou]
}

// **negrito** e `código` do Markdown do cofre, sem innerHTML.
function Md({ texto }) {
  const partes = String(texto ?? '').split(/(\*\*.+?\*\*|`[^`]+`)/g)
  return partes.map((p, i) => {
    if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) return <strong key={i}><Md texto={p.slice(2, -2)} /></strong>
    if (p.length > 2 && p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>
    return p
  })
}

export default function App() {
  const [dados, falhou] = useDados()
  const [oculto, setOculto] = useState(() => new Set())
  const [termo, setTermo] = useState('')
  const [selId, setSelId] = useState(null)
  const [girando, setGirando] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)

  // O grafo só é refeito quando notas ou ligações mudam, não a cada recarga.
  const assinatura = dados ? dados.notas.map(n => n.nome + n.titulo + ':' + (n.liga || []).join(',')).join('|') : ''
  const G = useMemo(() => (dados ? montarGrafo(dados.notas) : null), [assinatura]) // eslint-disable-line react-hooks/exhaustive-deps

  const raias = useMemo(() => {
    const r = { pendente: [], execucao: [], concluida: [] }
    for (const t of dados?.tarefas || []) (r[t.estado] || r.pendente).push(t)
    return r
  }, [dados])

  const achado = G?.porId.get(selId)
  const selecionado = achado && !oculto.has(achado.tipo) ? achado : null
  const selecionar = n => setSelId(n?.id ?? null)

  useEffect(() => {
    const esc = e => e.key === 'Escape' && setSelId(null)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])

  const alternarTipo = t => setOculto(o => {
    const n = new Set(o)
    n.has(t) ? n.delete(t) : n.add(t)
    return n
  })

  const buscar = e => {
    if (e.key !== 'Enter' || !termo || !G) return
    const melhor = G.nos
      .filter(n => !n.tag && rotulo(n).toLowerCase().includes(termo))
      .sort((a, b) => b.grau - a.grau)[0]
    if (melhor) selecionar(melhor)
  }

  return (
    <>
      <Topo G={G} raias={raias} dados={dados} falhou={falhou} girando={girando} setGirando={setGirando} />
      <main>
        <aside className="trilho" aria-label="Filtros do grafo">
          <input
            className="busca" type="search" placeholder="Buscar nota…" autoComplete="off" aria-label="Buscar nota"
            value={termo} onChange={e => setTermo(e.target.value.trim().toLowerCase())} onKeyDown={buscar}
          />
          <Tipos G={G} oculto={oculto} alternar={alternarTipo} />
          <Suposicoes itens={dados?.suposicoes || []} />
        </aside>

        <section className="palco" aria-label="Núcleo do cérebro">
          {G && (
            <Grafo G={G} oculto={oculto} termo={termo} selecionado={selecionado}
              onSelecionar={selecionar} girando={girando} />
          )}
          {!selecionado && <div className="dica-palco">arraste para girar · role para aproximar · clique numa nota</div>}
          {selecionado && <Detalhe no={selecionado} selecionar={selecionar} />}
          {!dados && (
            <div className="sem-dados">
              {falhou
                ? <p>Não consegui ler <code>/dados.json</code>.<br />Confira se o <code>painel.ps1</code> roda sem erro.</p>
                : <p>Carregando o cofre…</p>}
            </div>
          )}
        </section>
      </main>
      <Fluxo raias={raias} />
    </>
  )
}

function Topo({ G, raias, dados, falhou, girando, setGirando }) {
  const chip = (n, rot, cor) => (
    <span className="num" style={cor ? { '--cor': cor } : undefined}>
      {cor && <i />}<b>{n}</b>{rot}
    </span>
  )
  return (
    <header className="topo">
      <div className="marca"><span className="nucleo" aria-hidden="true" /><b>CerebroNB</b><span className="sub">painel</span></div>
      <div className="numeros">
        {chip(G?.notas ?? 0, 'notas')}
        {chip(G?.ligacoes ?? 0, 'ligações')}
        {chip(raias.pendente.length, 'pendentes', 'var(--st-pendente)')}
        {chip(raias.execucao.length, 'em execução', 'var(--st-execucao)')}
        {chip(raias.concluida.length, 'concluídas', 'var(--st-ok)')}
      </div>
      <div className="acoes">
        <span className={'ao-vivo' + (falhou || !dados ? ' parado' : '')}>
          {dados ? `dados de ${quando(dados.geradoEm)}` : 'sem dados'}
        </span>
        <button className="btn" aria-pressed={girando} onClick={() => setGirando(g => !g)}>Girar</button>
      </div>
    </header>
  )
}

function Tipos({ G, oculto, alternar }) {
  const cont = {}
  for (const n of G?.nos || []) if (!n.tag) cont[n.tipo] = (cont[n.tipo] || 0) + 1
  return (
    <>
      <h2>Tipos <span>clique para filtrar</span></h2>
      <ul className="tipos">
        {Object.entries(TIPOS).filter(([k]) => cont[k]).map(([k, t]) => (
          <li key={k}>
            <button aria-pressed={!oculto.has(k)} style={{ '--cor': t.cor }} onClick={() => alternar(k)}>
              <i /><span>{t.nome}</span><b>{cont[k]}</b>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

function Suposicoes({ itens }) {
  const cheio = itens.length > LIMITE_SUPOSICOES
  return (
    <>
      <h2>Suposições <span>{itens.length} / {LIMITE_SUPOSICOES}</span></h2>
      <div className={'medidor' + (cheio ? ' cheio' : '')}>
        <i style={{ width: Math.min(100, (itens.length / LIMITE_SUPOSICOES) * 100) + '%' }} />
      </div>
      <ul className="sups">
        {itens.map((s, i) => <li key={i}><Md texto={s} /></li>)}
      </ul>
    </>
  )
}

function Detalhe({ no, selecionar }) {
  const t = tipoDe(no.tipo)
  const fora = new Set(no.liga)
  const notas = [...no.viz].filter(v => !v.tag)
  const sai = no.tag ? [] : notas.filter(v => fora.has(v.id))
  const entra = no.tag ? notas : notas.filter(v => !fora.has(v.id))

  return (
    <article className="detalhe" aria-live="polite">
      <header>
        <span className="chip" style={{ '--cor': t.cor }}>{no.tag ? 'tag' : t.um}</span>
        <button className="fechar" aria-label="Fechar" onClick={() => selecionar(null)}>×</button>
      </header>
      <h3>{rotulo(no)}</h3>
      {no.resumo && <p><Md texto={no.resumo} /></p>}
      <ListaNos titulo="Liga para" itens={sai} selecionar={selecionar} />
      <ListaNos titulo={no.tag ? 'Notas com esta tag' : 'Citada por'} itens={entra} selecionar={selecionar} />
      {!no.tag && (
        <a className="abrir" href={`obsidian://open?vault=cofre&file=${encodeURIComponent(no.id)}`}>Abrir no Obsidian</a>
      )}
    </article>
  )
}

function ListaNos({ titulo, itens, selecionar, max = 14 }) {
  if (!itens.length) return null
  const ordenados = [...itens].sort((a, b) => b.grau - a.grau)
  return (
    <>
      <h4>{titulo} · {itens.length}</h4>
      <ul>
        {ordenados.slice(0, max).map(v => (
          <li key={v.id}>
            <button style={{ '--cor': tipoDe(v.tipo).cor }} onClick={() => selecionar(v)}>{rotulo(v)}</button>
          </li>
        ))}
        {itens.length > max && <li className="mais">e mais {itens.length - max}</li>}
      </ul>
    </>
  )
}

function Fluxo({ raias }) {
  return (
    <section className="fluxo" aria-label="Fluxo de tarefas">
      {RAIAS.map(r => (
        <div key={r.id} className="raia" style={{ '--cor': r.cor }}>
          <header><i /><h2>{r.nome}</h2><b>{raias[r.id].length}</b></header>
          <div className="lista">
            {raias[r.id].length
              ? raias[r.id].map((t, i) => <Cartao key={i} t={t} />)
              : <p className="vazio">{r.vazio}</p>}
          </div>
        </div>
      ))}
    </section>
  )
}

function Cartao({ t }) {
  const { titulo, detalhe } = t.texto ? partir(t.texto) : { titulo: t.titulo || '', detalhe: t.detalhe || '' }
  const falhou = t.resultado && t.resultado !== 'ok'
  const cor = t.estado === 'pendente' ? 'var(--st-pendente)'
    : t.estado === 'execucao' ? 'var(--st-execucao)'
    : falhou ? 'var(--st-falha)' : 'var(--st-ok)'

  const meta = []
  if (t.origem && t.origem !== 'pendencia') meta.push(ORIGEM[t.origem] || t.origem)
  if (t.executor) meta.push(t.executor)
  if (t.minutos != null) meta.push(`${t.minutos} min`)
  if (t.arquivos != null) meta.push(`${t.arquivos} arq.`)
  if (t.quando) meta.push(quando(t.quando))

  return (
    <article className={'cartao ' + t.estado} style={{ '--cor': cor }} title={semMd(t.texto || [titulo, detalhe].filter(Boolean).join(' — '))}>
      <div className="l1">
        <h3><Md texto={titulo} /></h3>
        {t.origem === 'pendencia' && <span className="selo" style={{ '--cor': 'var(--st-pendente)' }}>você</span>}
        {falhou && <span className="selo" style={{ '--cor': 'var(--st-falha)' }}>{t.resultado}</span>}
      </div>
      {detalhe && <p><Md texto={detalhe} /></p>}
      {meta.length > 0 && <div className="meta">{meta.join(' · ')}</div>}
    </article>
  )
}
