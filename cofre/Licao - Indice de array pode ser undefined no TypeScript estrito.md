# Índice de array pode ser undefined no TypeScript estrito

#licao · 2026-10-23

Pega na checagem de tipos do mod do painel lateral (`cerebro`), antes de ele carregar. Falha minha — [[Regra - Toda falha vira licao]]. O dono pediu nota dos cinco.

**Erro:** o `tsc` reprovou o `register.tsx` com cinco erros, todos do mesmo tipo:

| # | Linha | O que eu escrevi | O que o compilador disse |
|---|---|---|---|
| 1 | 31 | `nome.test(h[1])` | `h[1]` pode ser `undefined` |
| 2 | 33 | `itens.push(m[1])` | `m[1]` pode ser `undefined` |
| 3 | 39 | `item.split(' — ')[0].replace(...)` | o objeto pode ser `undefined` |
| 4 | 49 | `gb(livre)` | `livre` (de uma desestruturação de array) pode ser `undefined` |
| 5 | 49 | `gb(total)` | idem |

E a correção do erro 2 **criou mais dois**: troquei por `m?.[1]`, mas `m` vinha de `dentro && linha.match(...)`, que é `false | RegExpMatchArray` — e `false` não aceita índice nenhum, nem com `?.`.

**Causa:** o `tsconfig` dos mods liga `noUncheckedIndexedAccess`: todo acesso por índice — `arr[0]`, `match[1]`, `const [a, b] = lista` — tem tipo `T | undefined`. Eu escrevi no estilo JavaScript, que assume que o índice existe. A segunda falha veio de corrigir o sintoma (pôr `?.`) sem olhar o tipo do lado esquerdo: o idioma `cond && expr` devolve `false`, não `undefined`.

**Regra:**

- Em TypeScript estrito, todo índice nasce com saída: `arr[0] ?? padrão`, `match?.[1]`, ou uma checagem antes.
- Valor condicional é ternário (`cond ? expr : undefined`), não `cond && expr`, quando o resultado ainda vai ser indexado ou encadeado.
- Corrigir erro de tipo olhando o **tipo inteiro** da expressão, não só a posição que o compilador sublinhou.
- Mod só conta como pronto depois de `claude plugin validate` **e** `tsc` limpos. O validate passou com os cinco erros dentro — ele confere o que o motor aceita, não os tipos.

**Como conferir:**

```
npx -y -p typescript@5.9 tsc -p <tsconfig fora da pasta do mod>
```

com `noUncheckedIndexedAccess: true`, como manda o cabeçalho dos tipos do Claude Code. Saída 0 e nenhuma linha: limpo.

**Custo:** duas rodadas de compilação a mais. Barato porque o `tsc` rodou antes de o mod carregar; no painel aberto, o erro 3 viraria uma exceção silenciosa e um bloco vazio.

## Ligações

[[Licao - Lista generica estoura no PowerShell 5]] — mesma família de defeito: o caminho que só quebra quando o dado não vem como esperado.
