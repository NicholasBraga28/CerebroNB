// Avaliacao do fim de um turno: chegou ao fim satisfatorio ou precisa de polimento?
// Funcao pura, testada em avaliar.test.ts. Os sinais sao objetivos; o que o Cerebro
// "aprende" vem do dono concordar ou nao no painel (aprendizado/avaliacoes.jsonl),
// que a revisao periodica le para propor regras melhores aqui.

export type Veredito = 'satisfatoria' | 'polir' | 'conversa'

export type Sinais = {
  motivo: string            // turn.complete: answer | aborted | error | refusal; o mod: interrompido
  tocados: number           // arquivos que o turno editou
  commits: number           // commits feitos desde o inicio do turno, nos repos tocados
  sujos: string[]           // arquivos tocados que ficaram sem commit
  testes: boolean | null    // o ultimo teste rodado passou? null = nenhum rodou
  ultimoErro: boolean       // a ultima ferramenta do turno deu erro
  erros: number             // erros de ferramenta no turno inteiro
}

export function avaliar(s: Sinais): { veredito: Veredito; razoes: string[] } {
  const polir: string[] = []
  if (s.motivo === 'aborted') polir.push('Você interrompeu o turno antes do fim.')
  if (s.motivo === 'error') polir.push('O turno terminou com erro da API.')
  if (s.motivo === 'refusal') polir.push('O modelo recusou o pedido.')
  if (s.motivo === 'interrompido') polir.push('O fim do turno não foi visto: o mod recarregou ou a sessão fechou no meio dele.')

  if (polir.length === 0 && s.tocados === 0 && s.commits === 0) {
    return { veredito: 'conversa', razoes: ['Só conversa: nenhum arquivo mudou.'] }
  }

  if (s.testes === false) polir.push('O último teste rodado falhou.')
  if (s.sujos.length > 0) {
    const nomes = s.sujos.slice(0, 3).map(p => p.split('/').pop()).join(', ')
    const mais = s.sujos.length > 3 ? ` e mais ${s.sujos.length - 3}` : ''
    polir.push(`${s.sujos.length} arquivo(s) mudado(s) sem commit: ${nomes}${mais}.`)
  }
  if (s.ultimoErro) polir.push('A última ação do turno deu erro.')

  if (polir.length > 0) return { veredito: 'polir', razoes: polir }

  const razoes = [s.commits > 0 ? `${s.commits} commit(s), nada solto.` : 'Nada ficou sem commit.']
  if (s.testes === true) razoes.push('O último teste rodado passou.')
  if (s.erros > 0) razoes.push(`${s.erros} erro(s) no caminho, resolvidos antes do fim.`)
  return { veredito: 'satisfatoria', razoes }
}

// Comando que roda testes: o resultado dele vira o sinal `testes`. So vale no comeco de cada
// comando (linha nova, &&, ||, ;, parentese ou chave): `git commit -m "corrige tsc"` e
// `cat testar.ps1` nao rodam teste. Aceita `VAR=x`, `time` e `&` antes do comando.
// ponytail: `;`, `&&` ou `(` dentro de aspas ainda abrem comando (`-m "fix (tsc)"`); contar
// aspas se aparecer de verdade.
const INICIO = String.raw`(?:^|&&|\|\||[;({])\s*(?:\w+=\S*\s+|time\s+)*&?\s*"?`
const TESTES = [
  String.raw`(?:powershell|pwsh)\b[^;&|\n]*testar\.ps1`,
  String.raw`[\w.:\/\\-]*testar\.ps1`,
  String.raw`npm (?:run )?test\b`,
  String.raw`(?:python3?|py)\b[^;&|\n]*(?:--autoteste|-m pytest)`,
  String.raw`pytest\b`,
  String.raw`claude plugin test\b`,
  String.raw`npx\b[^;&|\n]*?\btsc\b`,
  String.raw`(?:[\w.:\/\\-]*\/)?tsc\b`,
]
export const COMANDO_DE_TESTE = new RegExp(`${INICIO}(?:${TESTES.join('|')})`, 'm')
