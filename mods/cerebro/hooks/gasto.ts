// Quando avisar que a sessao esta cara (D-11). Conta tokens, e nao o percentual da janela:
// cada turno reenvia o contexto inteiro, e e isso que gasta a cota do Pro.
export const TOKENS_REVISAR = 150_000
export const TOKENS_FECHAR = 300_000
export const COTA_FECHAR = 85      // % da janela de 5 h: a regra do CLAUDE.md
export const COMMITS_REVISAR = 4   // progresso que pede a revisao de contexto limpo

export const REVISAR = '/atacar os commits desta sessão, no Antigravity'
export type Aviso = { chave: string; texto: string; comando: string }

const mil = (n: number) => `${Math.round(n / 1000)} mil tokens`

// A chave diz se o aviso ja foi dado: fechar e revisar por tokens, uma vez por sessao;
// revisar por commits, a cada COMMITS_REVISAR novos.
export function avisoDeGasto(tokens: number, cota5h: number | null, commits: number): Aviso | null {
  if (cota5h !== null && cota5h >= COTA_FECHAR) {
    return { chave: 'fechar', comando: '/fechar', texto: `Cota de 5 h em ${cota5h}%: feche com /fechar e espere a janela renovar.` }
  }
  if (tokens >= TOKENS_FECHAR) {
    return { chave: 'fechar', comando: '/fechar', texto: `Contexto em ${mil(tokens)}: feche com /fechar e abra uma sessão nova.` }
  }
  if (commits >= COMMITS_REVISAR) {
    const lote = Math.floor(commits / COMMITS_REVISAR)
    return { chave: `revisar-${lote}`, comando: REVISAR, texto: `${commits} commits nesta sessão: hora da revisão de contexto limpo.` }
  }
  if (tokens >= TOKENS_REVISAR) {
    return { chave: 'revisar-tokens', comando: REVISAR, texto: `Contexto em ${mil(tokens)}: revise o que foi feito antes que fique caro.` }
  }
  return null
}
