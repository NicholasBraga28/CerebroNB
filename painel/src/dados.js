// Mesmas cores do snippet cores.css e do graph.json do cofre.
export const TIPOS = {
  mapa:      { nome: 'Mapa',       um: 'Mapa',      cor: '#F4F1FF' },
  projeto:   { nome: 'Projetos',   um: 'Projeto',   cor: '#A07BF6' },
  conceito:  { nome: 'Conceitos',  um: 'Conceito',  cor: '#8B93A7' },
  peca:      { nome: 'Peças',      um: 'Peça',      cor: '#3B82F6' },
  agente:    { nome: 'Agentes',    um: 'Agente',    cor: '#F5A524' },
  decisao:   { nome: 'Decisões',   um: 'Decisão',   cor: '#2DBE7E' },
  regra:     { nome: 'Regras',     um: 'Regra',     cor: '#E5484D' },
  licao:     { nome: 'Lições',     um: 'Lição',     cor: '#06B6D4' },
  pendencia: { nome: 'Pendências', um: 'Pendência', cor: '#E93D82' },
  tecnica:   { nome: 'Técnicas',   um: 'Técnica',   cor: '#A3E635' },
  outro:     { nome: 'Outras',     um: 'Nota',      cor: '#6B7280' },
}

export const ORIGEM = {
  pendencia: 'espera você',
  falta: 'a fazer',
  tarefa: 'tarefa atual',
  bracal: 'suporte',
  validado: 'validado',
}

export const RAIAS = [
  { id: 'pendente', nome: 'Pendentes', cor: 'var(--st-pendente)', vazio: 'Nada esperando.' },
  { id: 'execucao', nome: 'Em execução', cor: 'var(--st-execucao)', vazio: 'Nada rodando agora.' },
  { id: 'concluida', nome: 'Concluídas', cor: 'var(--st-ok)', vazio: 'Nada concluído ainda.' },
]

// CLAUDE.md: mais de 5 suposições vira pendência.
export const LIMITE_SUPOSICOES = 5

export const tipoDe = t => TIPOS[t] || TIPOS.outro
// O título vem do H1 da nota, que tem acento; o nome do arquivo não tem.
export const rotulo = n => (n.tag ? '#' + n.tipo : n.titulo || n.id.replace(/^[A-Za-z]+ - /, ''))
export const semMd = s => String(s ?? '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1')

// Item do ESTADO.md vira título + detalhe: o trecho em negrito (e o que vem
// até o travessão) é o título; o resto é o detalhe.
export function partir(texto) {
  const t = String(texto || '').trim()
  const m = t.match(/^\*\*(.+?)\*\*\s*(.*)$/)
  if (m) {
    let titulo = m[1]
    let resto = m[2]
    const i = resto.indexOf(' — ')
    if (i >= 0) { titulo += ' ' + resto.slice(0, i); resto = resto.slice(i + 3) }
    else if (resto.startsWith('— ')) resto = resto.slice(2)
    return { titulo: titulo.trim(), detalhe: resto.trim() }
  }
  const i = t.indexOf(' — ')
  if (i > 0 && i < 100) return { titulo: t.slice(0, i), detalhe: t.slice(i + 3) }
  return { titulo: t, detalhe: '' }
}

export function quando(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const p = x => String(x).padStart(2, '0')
  return iso.length <= 10
    ? `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}`
    : `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`
}
