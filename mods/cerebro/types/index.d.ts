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

declare module 'claude-code' {
  interface PluginState {
    cerebro: { retrato: Retrato | null }
  }
}
