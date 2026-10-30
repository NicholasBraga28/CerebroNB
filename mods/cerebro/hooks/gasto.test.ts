import { expect, test } from 'claude-code/testing'

import { avisoDeGasto, REVISAR } from './gasto.ts'

test('sessao leve: nenhum aviso', async () => {
  expect(avisoDeGasto(40_000, 30, 1)).toBe(null)
})

test('cota de 5 h em 85% fecha, mesmo com contexto leve', async () => {
  const a = avisoDeGasto(10_000, 85, 0)
  expect(a?.chave).toBe('fechar')
  expect(a?.comando).toBe('/fechar')
})

test('contexto em 300 mil fecha antes de pedir revisao', async () => {
  expect(avisoDeGasto(300_000, null, 9)?.chave).toBe('fechar')
})

test('a cada 4 commits, uma revisao nova', async () => {
  expect(avisoDeGasto(20_000, 10, 4)?.chave).toBe('revisar-1')
  expect(avisoDeGasto(20_000, 10, 7)?.chave).toBe('revisar-1')
  expect(avisoDeGasto(20_000, 10, 8)?.chave).toBe('revisar-2')
  expect(avisoDeGasto(20_000, 10, 8)?.comando).toBe(REVISAR)
})

test('contexto em 150 mil pede revisao', async () => {
  expect(avisoDeGasto(150_000, null, 0)?.chave).toBe('revisar-tokens')
})
