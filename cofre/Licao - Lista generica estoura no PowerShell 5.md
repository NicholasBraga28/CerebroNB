# Lista genérica estoura no PowerShell 5

#licao · 2026-10-23

Pega ao montar o `painel.ps1`. Falha minha — [[Regra - Toda falha vira licao]].

**Erro:** o gerador do painel morreu com `Os tipos de argumento não correspondem` (`ArgumentException`), apontando a linha `notas = @(Ler-Cofre)` de um dicionário `[ordered]` de várias linhas. Gastei cinco rodadas testando a função `Ler-Cofre`, indexação de `OrderedDictionary`, `if` dentro de literal — tudo passava isolado.

**Causa:** duas, uma escondendo a outra.

1. O culpado era a linha **de baixo**: `tarefas = @($tarefas)`. No PowerShell 5.1, `@()` sobre uma `List[object]` cujos itens são `OrderedDictionary` lança essa exceção. O erro não é do conteúdo, é do operador.
2. Num literal de hashtable com várias linhas, o 5.1 **atribui a exceção à linha do valor anterior**. O número de linha do erro estava errado, e eu confiei nele.

**Regra:**

- Lista genérica vira array com `.ToArray()`, nunca com `@($lista)`.
- Quando um literal de várias linhas falha, **não confie na linha do erro**: extraia cada valor para uma variável e teste um por um. Isolar antes de formular hipótese — foi o que achou o defeito, e foi a última coisa que eu fiz, quando devia ter sido a primeira.

**Como conferir:** reproduz em uma linha —

```powershell
$t = New-Object System.Collections.Generic.List[object]; $t.Add([ordered]@{a=1}); @($t)
```

Se estourar, o PowerShell é o 5.1 e a armadilha está ativa. Para varrer os scripts:

```
grep -n '@(\$[a-z]*)' *.ps1
```

e conferir se alguma das variáveis é `List[...]`.

**Custo:** cinco rodadas de diagnóstico na função errada, por causa de um número de linha.

## Ligações

[[Licao - ps1 sem BOM vira ANSI no PowerShell 5]] · [[Licao - stderr nativo mata o script no PowerShell 5]] — a mesma versão do PowerShell, três armadilhas no mesmo dia.
