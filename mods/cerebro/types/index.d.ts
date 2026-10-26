export type Execucao = {
  quando: string
  executor: string
  modo: string
  saiu: string
  alerta?: string
}

export type Registro = { hash: string; quando: string; texto: string }

export type Retrato = {
  raiz: string
  lidoEm: number
  pendencias: string[]
  suposicoes: number
  ramLivreGb: number | null
  ramTotalGb: number | null
  execucoes: Execucao[]
  registros: Registro[]
}

export type Ultima = { ferramenta: string; alvo: string; quando: number }

export type Fim = {
  quando: number
  motivo: string
  veredito: 'satisfatoria' | 'polir' | 'conversa'
  razoes: string[]
  commits: number
  sujos: string[]
}

export type Turno = {
  id: string
  inicio: number
  pedido: string
  acoes: number
  erros: number
  ultimoErro: boolean
  testes: boolean | null
  tocados: string[]
  lidos: string[]
  ultima: Ultima | null
  fim?: Fim
}

// O que o painel lateral mostra desta sessao, em "Agora".
export type Vivo = {
  estado: 'trabalhando' | 'parada'
  desde: number | null
  ultima: Ultima | null
  fim: Fim | null
}

declare module 'claude-code' {
  interface PluginState {
    cerebro: { retrato: Retrato | null; vivo: Vivo | null }
  }
}
