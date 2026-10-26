import { expect, test } from 'claude-code/testing'

import { avaliar, COMANDO_DE_TESTE } from './avaliar.ts'

const base = { motivo: 'answer', tocados: 2, commits: 1, sujos: [], testes: null, ultimoErro: false, erros: 0 }

test('commitado e sem erro: satisfatoria', async () => {
  const r = avaliar(base)
  expect(r.veredito).toBe('satisfatoria')
  expect(r.razoes[0]).toBe('1 commit(s), nada solto.')
})

test('nada mudou: so conversa', async () => {
  expect(avaliar({ ...base, tocados: 0, commits: 0 }).veredito).toBe('conversa')
})

test('interrompido conta como polir mesmo sem arquivo', async () => {
  const r = avaliar({ ...base, motivo: 'aborted', tocados: 0, commits: 0 })
  expect(r.veredito).toBe('polir')
})

test('turno que nao viu o proprio fim: polir, mesmo sem arquivo', async () => {
  const r = avaliar({ ...base, motivo: 'interrompido', tocados: 0, commits: 0 })
  expect(r.veredito).toBe('polir')
  expect(r.razoes[0]).toBe('O fim do turno não foi visto: o mod recarregou ou a sessão fechou no meio dele.')
})

test('arquivo sem commit e teste falho: polir com as duas razoes', async () => {
  const r = avaliar({ ...base, sujos: ['D:/CerebroNB/cofre/A.md', 'D:/CerebroNB/x.ps1'], testes: false })
  expect(r.veredito).toBe('polir')
  expect(r.razoes.length).toBe(2)
  expect(r.razoes[1]).toBe('2 arquivo(s) mudado(s) sem commit: A.md, x.ps1.')
})

test('erro no meio, corrigido no fim: satisfatoria', async () => {
  const r = avaliar({ ...base, erros: 2, testes: true })
  expect(r.veredito).toBe('satisfatoria')
  expect(r.razoes.length).toBe(3)
})

test('reconhece comando de teste', async () => {
  expect(COMANDO_DE_TESTE.test('powershell -File testar.ps1 -Worktree .')).toBe(true)
  expect(COMANDO_DE_TESTE.test('python -I revisar.py --autoteste')).toBe(true)
  expect(COMANDO_DE_TESTE.test('git status')).toBe(false)
  expect(COMANDO_DE_TESTE.test('cd mods/cerebro && npx tsc --noEmit')).toBe(true)
  expect(COMANDO_DE_TESTE.test('& .\\testar.ps1')).toBe(true)
  expect(COMANDO_DE_TESTE.test('claude plugin test .')).toBe(true)
  expect(COMANDO_DE_TESTE.test('cd mods/cerebro && npx -y -p typescript@5 tsc --noEmit -p .')).toBe(true)
  expect(COMANDO_DE_TESTE.test('cd D:/CerebroNB\npowershell -File testar.ps1')).toBe(true)
  expect(COMANDO_DE_TESTE.test('& "D:\\CerebroNB\\testar.ps1"')).toBe(true)
  expect(COMANDO_DE_TESTE.test('CI=1 npm test')).toBe(true)
  expect(COMANDO_DE_TESTE.test('./node_modules/.bin/tsc -p .')).toBe(true)
})

test('palavra de teste no meio do comando nao e teste', async () => {
  for (const c of ['git commit -m "corrige tsc"', 'cat testar.ps1', 'git add testar.ps1', 'grep pytest x.py', 'grep -n autoteste revisar.py']) {
    expect(COMANDO_DE_TESTE.test(c)).toBe(false)
  }
})
