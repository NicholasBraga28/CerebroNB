import { useEffect, useMemo, useRef, useState } from 'react'
import Grafo from './Grafo.jsx'
import { montarGrafo } from './grafo.js'
import {
  LIMITE_SUPOSICOES, ORIGEM, RAIAS, TIPOS,
  partir, quando, rotulo, semMd, tipoDe,
} from './dados.js'
import { avaliar, duracao, montarRaias, notaDoCaminho, pedir, useAgora, useAtividade, useFocos } from './vivo.js'

// O painel.ps1 gera /dados.json; o vite.config.js regenera a cada pedido.
function useDados(intervalo) {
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

// **negrito**, `código` e [[ligações]] do Markdown do cofre, sem innerHTML.
function Md({ texto }) {
  const partes = String(texto ?? '').split(/(\*\*.+?\*\*|`[^`]+`|\[\[[^\]]+\]\])/g)
  return partes.map((p, i) => {
    if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) return <strong key={i}><Md texto={p.slice(2, -2)} /></strong>
    if (p.length > 2 && p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>
    if (p.startsWith('[[') && p.endsWith(']]')) {
      const nome = p.slice(2, -2).split('|').pop()
      return <span key={i} className="ref">{nome.replace(/^[A-Za-z]+ - /, '')}</span>
    }
    return p
  })
}

// Blocos de Markdown de uma seção de nota: parágrafo, lista, tabela, bloco de código.
function Texto({ md }) {
  const blocos = String(md ?? '').trim().split(/\n\s*\n/).filter(Boolean)
  return blocos.map((b, i) => {
    const linhas = b.split('\n')
    if (b.startsWith('```')) return <pre key={i}><code>{linhas.slice(1, -1).join('\n')}</code></pre>
    if (linhas.every(l => /^\s*\d+\.\s/.test(l) || /^\s{2,}\S/.test(l))) {
      return <ol key={i}>{linhas.filter(l => /^\s*\d+\.\s/.test(l)).map((l, j) => <li key={j}><Md texto={l.replace(/^\s*\d+\.\s/, '')} /></li>)}</ol>
    }
    if (linhas.every(l => /^\s*[-*]\s/.test(l) || /^\s{2,}\S/.test(l))) {
      return <ul key={i}>{linhas.filter(l => /^\s*[-*]\s/.test(l)).map((l, j) => <li key={j}><Md texto={l.replace(/^\s*[-*]\s/, '')} /></li>)}</ul>
    }
    if (linhas[0].startsWith('|')) {
      const celulas = l => l.replace(/^\||\|$/g, '').split('|').map(c => c.trim())
      const [cab, , ...corpo] = linhas
      return (
        <table key={i}>
          <thead><tr>{celulas(cab).map((c, j) => <th key={j}><Md texto={c} /></th>)}</tr></thead>
          <tbody>{corpo.map((l, j) => <tr key={j}>{celulas(l).map((c, k) => <td key={k}><Md texto={c} /></td>)}</tr>)}</tbody>
        </table>
      )
    }
    return <p key={i}><Md texto={linhas.join(' ')} /></p>
  })
}

export default function App() {
  const [atividade, recarregarAtividade] = useAtividade()
  const trabalhando = !!atividade?.sessoes.some(s => s.estado === 'trabalhando')
  // Com o Claude trabalhando, o cofre é relido mais vezes: a ligação nova aparece logo.
  const [dados, falhou] = useDados(trabalhando ? 4000 : 15000)
  const [oculto, setOculto] = useState(() => new Set())
  const [termo, setTermo] = useState('')
  const [selId, setSelId] = useState(null)
  const [aberto, setAberto] = useState(null)
  const [girando, setGirando] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)

  // O grafo só é refeito quando notas ou ligações mudam; parte das posições do anterior.
  const anterior = useRef(null)
  const assinatura = dados ? dados.notas.map(n => n.nome + n.titulo + (n.resumo ?? '') + ':' + (n.liga || []).join(',')).join('|') : ''
  const G = useMemo(() => {
    if (!dados) return null
    const g = montarGrafo(dados.notas, anterior.current)
    anterior.current = g
    return g
  }, [assinatura]) // eslint-disable-line react-hooks/exhaustive-deps

  const pastas = useMemo(() => (dados?.notas ?? []).filter(n => n.pasta).map(n => [n.pasta, n.nome]), [dados])
  const focos = useFocos(atividade, G, pastas)
  // Rodadas do braçal, cada uma com a nota do projeto da worktree (quando a worktree fica no Cérebro).
  const bracal = useMemo(() => (atividade?.bracal ?? []).map(b => ({ ...b, alvo: notaDoCaminho(b.worktree, G, pastas) })),
    [atividade, G, pastas])
  const vivo = useMemo(() => ({ trabalhando, focos, bracal }), [trabalhando, focos, bracal])
  const raias = useMemo(() => montarRaias(dados, atividade), [dados, atividade])

  const achado = G?.porId.get(selId)
  const selecionado = achado && !oculto.has(achado.tipo) ? achado : null
  const selecionar = n => setSelId(n?.id ?? null)

  useEffect(() => {
    const esc = e => e.key === 'Escape' && !aberto && setSelId(null)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [aberto])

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

  const notaDe = item => dados?.notas.find(n => n.nome === item?.nota) ?? null
  const darVeredito = async (turno, veredito) => {
    await avaliar(turno, veredito)
    recarregarAtividade()
  }

  return (
    <>
      <Topo G={G} raias={raias} dados={dados} falhou={falhou} girando={girando} setGirando={setGirando} trabalhando={trabalhando} />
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
              onSelecionar={selecionar} girando={girando} vivo={vivo} />
          )}
          {!selecionado && (
            <div className="dica-palco">
              {bracal.length ? 'o agente de suporte Antigravity está trabalhando: a energia sai do Claude, passa por ele e acende o projeto'
                : trabalhando ? 'o Claude está trabalhando: a energia sai dele e acende o que ele toca'
                : 'arraste para girar · role para aproximar · clique numa nota'}
            </div>
          )}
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
      <Fluxo raias={raias} placar={atividade?.placar} abrir={setAberto} darVeredito={darVeredito} />
      {aberto && (
        <Revisao item={aberto} nota={notaDe(aberto)} fechar={() => setAberto(null)} darVeredito={darVeredito} />
      )}
    </>
  )
}

function Atomo({ ativo }) {
  return (
    <svg className={'atomo' + (ativo ? ' ativo' : '')} viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true">
      <g className="orbitas" fill="none" stroke="currentColor" strokeWidth="1.1">
        <ellipse rx="10.5" ry="3.8" />
        <ellipse rx="10.5" ry="3.8" transform="rotate(60)" />
        <ellipse rx="10.5" ry="3.8" transform="rotate(120)" />
      </g>
      <circle className="nucleo-atomo" r="2.3" />
    </svg>
  )
}

function Topo({ G, raias, dados, falhou, girando, setGirando, trabalhando }) {
  const chip = (n, rot, cor) => (
    <span className="num" style={cor ? { '--cor': cor } : undefined}>
      {cor && <i />}<b>{n}</b>{rot}
    </span>
  )
  return (
    <header className="topo">
      <div className="marca" title={trabalhando ? 'O Claude está trabalhando' : undefined}>
        <Atomo ativo={trabalhando} /><b>CerebroNB</b><span className="sub">painel</span>
      </div>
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

// ---------- fluxo de tarefas ----------

const VEREDITO = { satisfatoria: 'satisfatória', polir: 'precisa de polimento', conversa: 'só conversa' }
const primeiraLinha = s => String(s || '').split('\n').find(l => l.trim())?.trim() ?? ''

// O texto de um turno pode começar com etiquetas do app: avisos do sistema, relatório de
// subagente, comando de barra (<command-name>/x</command-name><command-args>…</command-args>).
// O título mostra o que foi pedido, não a etiqueta. Vale para turnos antigos também, e o
// mod corta o texto em 400 caracteres, então a etiqueta de fechamento pode faltar.
function tituloDoTurno(s) {
  const t = String(s || '').replace(/<system-reminder>[\s\S]*?(<\/system-reminder>|$)/g, '').trim()
  if (t.startsWith('<agent-message')) return 'Relatório de um subagente desta sessão'
  const nome = /<command-(?:name|message)>\s*\/?([^<\s]+)/.exec(t)?.[1]
  if (nome) {
    const pedido = primeiraLinha(/<command-args>([\s\S]*?)(<\/command-args>|$)/.exec(t)?.[1])
    return pedido ? `/${nome}: ${pedido}` : `/${nome}`
  }
  return primeiraLinha(t)
}

function Fluxo({ raias, placar, abrir, darVeredito }) {
  const agora = useAgora(raias.execucao.some(x => x.tipo === 'vivo' || x.tipo === 'bracal-vivo'))
  return (
    <section className="fluxo" aria-label="Fluxo de tarefas">
      {RAIAS.map(r => (
        <div key={r.id} className="raia" style={{ '--cor': r.cor }}>
          <header>
            <i /><h2>{r.nome}</h2>
            {r.id === 'concluida' && placar?.total > 0 && (
              <span className="placar" title="Quantas vezes o Cérebro julgou o fim do turno do mesmo jeito que você">
                acertou {placar.acertos} de {placar.total}
              </span>
            )}
            <b>{raias[r.id].length}</b>
          </header>
          <div className="lista">
            {raias[r.id].length
              ? raias[r.id].map(x => <Cartao key={x.id ?? x.texto ?? `${x.origem}:${x.titulo}:${x.quando}`} x={x} agora={agora} abrir={abrir} darVeredito={darVeredito} />)
              : <p className="vazio">{r.vazio}</p>}
          </div>
        </div>
      ))}
    </section>
  )
}

function Cartao({ x, agora, abrir, darVeredito }) {
  if (x.tipo === 'vivo' || x.tipo === 'sem-sinal') {
    const t = x.turno
    const ultima = t.ultima ? `${t.ultima.ferramenta} ${t.ultima.alvo.split('/').pop()}` : 'pensando'
    return (
      <article className={'cartao ' + (x.tipo === 'vivo' ? 'execucao vivo' : 'sem-sinal')}
        style={{ '--cor': x.tipo === 'vivo' ? 'var(--st-execucao)' : 'var(--st-falha)' }}>
        <div className="l1">
          <h3>{tituloDoTurno(t.pedido) || 'Turno sem texto'}</h3>
          <span className="selo" style={{ '--cor': x.tipo === 'vivo' ? 'var(--st-execucao)' : 'var(--st-falha)' }}>
            {x.tipo === 'vivo' ? 'ao vivo' : 'sem sinal'}
          </span>
        </div>
        <p>{x.tipo === 'vivo'
          ? <>agora: <code>{ultima}</code></>
          : 'Sem sinal há mais de 10 min: a sessão pode ter sido fechada no meio do turno.'}</p>
        <div className="meta">{`há ${duracao(agora - t.inicio)} · ${t.acoes} ações${t.erros ? ` · ${t.erros} erro(s)` : ''}`}</div>
      </article>
    )
  }

  if (x.tipo === 'bracal-vivo') {
    const pasta = String(x.worktree ?? '').split(/[\\/]/).filter(Boolean).pop() ?? ''
    return (
      <article className="cartao execucao vivo" style={{ '--cor': 'var(--st-bracal)' }}>
        <div className="l1">
          <h3>{x.titulo || 'Rodada do agente de suporte'}</h3>
          <span className="selo" style={{ '--cor': 'var(--st-bracal)' }}>suporte</span>
        </div>
        <p>Antigravity{x.modelo ? <> · <code>{x.modelo}</code></> : null}{pasta ? <> · em <code>{pasta}</code></> : null}</p>
        <div className="meta">{`há ${duracao(agora - x.inicio)} · o Claude confere quando terminar`}</div>
      </article>
    )
  }

  if (x.tipo === 'turno') {
    const t = x.turno
    const polir = x.efetivo === 'polir'
    const cor = polir ? 'var(--st-polir)' : 'var(--st-ok)'
    const corpo = (
      <>
        <div className="l1">
          <h3>{tituloDoTurno(t.pedido) || 'Turno sem texto'}</h3>
          <span className="selo" style={{ '--cor': cor }}>{polir ? 'polir' : 'ok'}</span>
        </div>
        <p>{t.fim.razoes.join(' ')}</p>
        <div className="meta">{`${VEREDITO[x.efetivo]}${x.dono ? ' (você)' : ''} · ${quando(new Date(t.fim.quando).toISOString())}`}</div>
      </>
    )
    if (polir) {
      return <button className="cartao clicavel" style={{ '--cor': cor }} onClick={() => abrir(x)}>{corpo}</button>
    }
    return (
      <article className="cartao" style={{ '--cor': cor }}>
        {corpo}
        <div className="opiniao" role="group" aria-label="O Cérebro julgou certo?">
          <span>julgou certo?</span>
          <button aria-pressed={x.dono === 'satisfatoria'} onClick={() => darVeredito(t, 'satisfatoria')}>está boa</button>
          <button aria-pressed={x.dono === 'polir'} onClick={() => darVeredito(t, 'polir')}>precisa polir</button>
        </div>
      </article>
    )
  }

  const { titulo, detalhe } = x.texto ? partir(x.texto) : { titulo: x.titulo || '', detalhe: x.detalhe || '' }
  const falhou = x.resultado && x.resultado !== 'ok'
  const cor = x.estado === 'pendente' ? 'var(--st-pendente)'
    : x.estado === 'execucao' ? 'var(--st-execucao)'
    : falhou ? 'var(--st-falha)' : 'var(--st-ok)'
  const meta = []
  if (x.origem && x.origem !== 'pendencia') meta.push(ORIGEM[x.origem] || x.origem)
  if (x.executor) meta.push(x.executor)
  if (x.minutos != null) meta.push(`${x.minutos} min`)
  if (x.arquivos != null) meta.push(`${x.arquivos} arq.`)
  if (x.quando) meta.push(quando(x.quando))
  const corpo = (
    <>
      <div className="l1">
        <h3><Md texto={titulo} /></h3>
        {x.origem === 'pendencia' && <span className="selo" style={{ '--cor': 'var(--st-pendente)' }}>você</span>}
        {falhou && <span className="selo" style={{ '--cor': 'var(--st-falha)' }}>{x.resultado}</span>}
      </div>
      {detalhe && <p><Md texto={detalhe} /></p>}
      {meta.length > 0 && <div className="meta">{meta.join(' · ')}</div>}
    </>
  )
  if (x.estado === 'pendente') {
    return <button className="cartao clicavel" style={{ '--cor': cor }} onClick={() => abrir(x)}>{corpo}</button>
  }
  return <article className={'cartao ' + x.estado} style={{ '--cor': cor }} title={semMd(x.texto || titulo)}>{corpo}</article>
}

// ---------- revisão de uma tarefa pendente ----------

const POR_QUE_POLIR =
  'Turno que termina com arquivo solto, teste falhando ou erro deixa o próximo começando de um estado que ninguém conferiu. ' +
  'É para isso que existem o portão e a regra de commitar só os arquivos da rodada: o Cérebro só aprende com o que fechou.'

const MANUAL_POLIR =
  '1. Leia o que o Cérebro achou, acima.\n2. Corrija o que faltou: rode o teste que falhou, termine a edição, ou descarte o que não deve ficar.\n' +
  '3. Commite só os arquivos da rodada, com os nomes (nunca `git add -A`).'

function Revisao({ item, nota, fechar, darVeredito }) {
  const dialogo = useRef(null)
  const fecharAtual = useRef(fechar)
  fecharAtual.current = fechar
  const [modo, setModo] = useState(null)
  const [envio, setEnvio] = useState(null)

  // Abre uma vez só: o painel redesenha a cada leitura da atividade, e reabrir um
  // <dialog> já aberto dá erro.
  useEffect(() => {
    const d = dialogo.current
    if (!d.open) d.showModal()
    const aoFechar = () => fecharAtual.current()
    d.addEventListener('close', aoFechar)
    return () => d.removeEventListener('close', aoFechar)
  }, [])

  const ehTurno = item.tipo === 'turno'
  const s = nota?.secoes ?? {}
  const titulo = ehTurno ? tituloDoTurno(item.turno.pedido) : semMd(partir(item.texto).titulo)
  const enviar = m => pedir(item.id, m, setEnvio)

  return (
    <dialog ref={dialogo} className="revisao" aria-labelledby="revisao-titulo">
      <header>
        <span className="chip" style={{ '--cor': ehTurno ? 'var(--st-polir)' : 'var(--st-pendente)' }}>
          {ehTurno ? 'precisa de polimento' : 'pendente'}
        </span>
        <button className="fechar" aria-label="Fechar" onClick={() => dialogo.current.close()}>×</button>
      </header>
      <h2 id="revisao-titulo">{ehTurno ? `Acabamento: ${titulo}` : titulo}</h2>

      <div className="corpo">
        {ehTurno ? (
          <>
            <section><h3>O que o Cérebro achou</h3><ul>{item.turno.fim.razoes.map((r, i) => <li key={i}>{r}</li>)}</ul></section>
            <section><h3>Por que o Cérebro precisa</h3><p>{POR_QUE_POLIR}</p></section>
            <section><h3>Pedido original</h3><p className="citacao">{item.turno.pedido}</p></section>
            {item.turno.tocados.length > 0 && (
              <section><h3>Arquivos que o turno mexeu</h3>
                <ul className="arquivos">{item.turno.tocados.slice(0, 12).map(p => <li key={p}><code>{p}</code></li>)}</ul>
              </section>
            )}
            <section className={modo === 'manual' ? 'destaque' : ''}><h3>Resolver manualmente</h3><Texto md={MANUAL_POLIR} /></section>
          </>
        ) : nota ? (
          <>
            {s.falta && <section><h3>O que falta</h3><Texto md={s.falta} /></section>}
            {s.porque && <section><h3>Por que o Cérebro precisa</h3><Texto md={s.porque} /></section>}
            {s.manual && <section className={modo === 'manual' ? 'destaque' : ''}><h3>Resolver manualmente</h3><Texto md={s.manual} /></section>}
            {s.conferir && <section><h3>Como conferir</h3><Texto md={s.conferir} /></section>}
          </>
        ) : (
          <section>
            <p><Md texto={item.texto} /></p>
            <p className="aviso">Esta pendência ainda não tem nota no cofre: o Cérebro não sabe explicar por que ela importa. Peça para ele escrever a nota.</p>
          </section>
        )}
      </div>

      <EstadoDoEnvio envio={envio} />

      <footer>
        {ehTurno && (
          <button className="btn" onClick={async () => { await darVeredito(item.turno, 'satisfatoria'); dialogo.current.close() }}>
            Está boa assim
          </button>
        )}
        {modo === 'manual' ? (
          <>
            <button className="btn" onClick={() => setModo(null)}>Voltar</button>
            <button className="btn principal" onClick={() => enviar('manual')}>Já resolvi: pedir conferência</button>
          </>
        ) : (
          <>
            <button className="btn" onClick={() => setModo('manual')}>Resolver manualmente</button>
            <button className="btn principal" onClick={() => enviar('prompt-master')}>Resolver com Prompt Master</button>
          </>
        )}
      </footer>
    </dialog>
  )
}

function EstadoDoEnvio({ envio }) {
  const [copiado, setCopiado] = useState(false)
  if (!envio) return null
  const mensagem = {
    enviando: 'Montando o pedido…',
    'na-fila': 'Pedido na fila: esperando uma sessão do Claude em D:\\CerebroNB, aberta na tela, pegá-lo…',
    'no-campo': 'Pronto: o pedido está no campo de mensagem do Claude. Confira e aperte Enter.',
    'sem-sessao': 'Nenhuma sessão pegou o pedido ainda. Ele entra no campo de mensagem assim que uma sessão do Claude em D:\\CerebroNB estiver aberta na tela do app (vale por 10 minutos). Ou copie o texto abaixo.',
    erro: `Não deu para pedir: ${envio.mensagem}`,
  }[envio.estado]
  const copiar = async () => { await navigator.clipboard.writeText(envio.texto); setCopiado(true) }
  return (
    <div className={'envio ' + envio.estado} role="status">
      <p>{mensagem}</p>
      {envio.estado === 'sem-sessao' && envio.texto && (
        <>
          <pre>{envio.texto}</pre>
          <button className="btn" onClick={copiar}>{copiado ? 'Copiado' : 'Copiar o pedido'}</button>
        </>
      )}
    </div>
  )
}
